import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const BASE = "http://localhost:3200";
const EMAIL = process.env.E2E_EMAIL;
const PASSWORD = process.env.E2E_PASSWORD;
const SHOTS = path.resolve(".e2e/shots");
const PROFILE = path.resolve(".e2e/chrome-profile");

if (!EMAIL || !PASSWORD) {
  console.error("E2E_EMAIL and E2E_PASSWORD are required.");
  process.exit(1);
}

fs.mkdirSync(SHOTS, { recursive: true });
fs.rmSync(PROFILE, { recursive: true, force: true });

const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    "--remote-debugging-port=9222",
    `--user-data-dir=${PROFILE}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-gpu",
    "--disable-dev-shm-usage",
    "--window-size=1440,1000",
    "about:blank",
  ],
  { stdio: "ignore" },
);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} -> ${response.status}`);
  return response.json();
}

async function waitForDebugger() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      return await getJson("http://127.0.0.1:9222/json/version");
    } catch {
      await sleep(250);
    }
  }
  throw new Error("Chrome debugging endpoint did not start");
}

function createSession(wsUrl) {
  const socket = new WebSocket(wsUrl);
  const pending = new Map();
  let nextId = 1;
  const consoleErrors = [];
  const pageErrors = [];

  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.id) {
      const handler = pending.get(message.id);
      if (!handler) return;
      pending.delete(message.id);
      if (message.error) handler.reject(new Error(message.error.message));
      else handler.resolve(message.result);
      return;
    }
    if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") {
      consoleErrors.push(
        message.params.args.map((arg) => arg.value ?? arg.description ?? "").join(" "),
      );
    }
    if (message.method === "Runtime.exceptionThrown") {
      pageErrors.push(message.params.exceptionDetails?.text ?? "Uncaught exception");
    }
  });

  const ready = new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", reject, { once: true });
  });

  function send(method, params = {}) {
    const id = nextId++;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
  }

  return { socket, ready, send, consoleErrors, pageErrors };
}

function helpers() {
  return `
    (() => {
      const setValue = (selector, value) => {
        const element = document.querySelector(selector);
        if (!element) throw new Error("Missing element: " + selector);
        const setter = Object.getOwnPropertyDescriptor(
          element instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype,
          "value",
        ).set;
        setter.call(element, value);
        element.dispatchEvent(new Event("input", { bubbles: true }));
        element.dispatchEvent(new Event("change", { bubbles: true }));
      };
      const buttonByText = (text, root = document) => {
        const matches = [...root.querySelectorAll("button")].filter(
          (button) => button.textContent.trim() === text,
        );
        return matches[matches.length - 1] ?? null;
      };
      const clickText = (text) => {
        const button = buttonByText(text);
        if (!button) throw new Error("Missing button: " + text);
        button.click();
        return true;
      };
      window.__e2e = { setValue, clickText };
      return true;
    })()
  `;
}

async function run() {
  const version = await waitForDebugger();
  const targets = await getJson("http://127.0.0.1:9222/json/list");
  const page = targets.find((target) => target.type === "page");
  if (!page) throw new Error("No page target available");

  const session = createSession(page.webSocketDebuggerUrl);
  await session.ready;
  const { send } = session;

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false,
  });

  async function evaluate(expression) {
    const result = await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.text ?? "Evaluation failed");
    }
    return result.result.value;
  }

  async function navigate(url) {
    await send("Page.navigate", { url });
    await sleep(700);
  }

  async function waitFor(predicateExpression, label, timeoutMs = 12_000) {
    const started = Date.now();
    while (Date.now() - started < timeoutMs) {
      if (await evaluate(predicateExpression)) return;
      await sleep(250);
    }
    const body = await evaluate("document.body.innerText.slice(0, 800)");
    throw new Error(`Timed out waiting for ${label}. Body: ${body}`);
  }

  async function shot(name) {
    const metrics = await send("Page.getLayoutMetrics");
    const width = Math.ceil(metrics.cssContentSize.width);
    const height = Math.ceil(metrics.cssContentSize.height);
    const result = await send("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width, height: Math.min(height, 4000), scale: 1 },
    });
    fs.writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from(result.data, "base64"));
    console.log(`screenshot ${name} ${width}x${Math.min(height, 4000)}`);
  }

  // Unauthenticated deep link is redirected to login with a safe return path.
  await navigate(`${BASE}/users`);
  await waitFor(
    `location.pathname === "/login" && location.search.includes("redirect")`,
    "unauthenticated redirect",
  );
  console.log("PASS unauthenticated route redirects to login");
  await shot("01-login");

  await evaluate(helpers());
  await evaluate(`window.__e2e.setValue("#email", ${JSON.stringify(EMAIL)})`);
  await evaluate(`window.__e2e.setValue("#password", ${JSON.stringify(PASSWORD)})`);
  await evaluate(`document.querySelector('button[type="submit"]').click()`);
  await waitFor(`location.pathname === "/dashboard"`, "login redirect to dashboard");
  await waitFor(
    `document.body.innerText.includes("Welcome back") && document.body.innerText.includes("Your permissions")`,
    "dashboard content",
  );
  console.log("PASS real login opens the dashboard");
  await shot("02-dashboard");

  // Session restoration after a full page reload must revalidate with /auth/me.
  await send("Page.reload");
  await sleep(1200);
  await waitFor(
    `location.pathname === "/dashboard" && document.body.innerText.includes("Welcome back")`,
    "session restoration",
  );
  console.log("PASS session survives reload and is restored from the API");
  await shot("03-dashboard-reloaded");

  // Create a user through the real form.
  await navigate(`${BASE}/users/create`);
  await waitFor(`document.querySelector("#user-name")`, "create user form");
  await evaluate(helpers());
  await evaluate(`window.__e2e.setValue("#user-name", "E2E Operator")`);
  await evaluate(`window.__e2e.setValue("#user-email", "e2e.operator@sonoscan.local")`);
  await evaluate(`window.__e2e.setValue("#user-password", "Verification-Pass-42")`);
  await evaluate(`window.__e2e.setValue("#user-password-confirm", "Verification-Pass-42")`);
  await evaluate(`window.__e2e.clickText("Create user")`);
  await waitFor(
    `location.pathname.startsWith("/users/") && document.body.innerText.includes("E2E Operator")`,
    "created user detail",
  );
  console.log("PASS user created through the UI");
  await shot("04-user-detail");

  // Create a role with a permission through the UI.
  await navigate(`${BASE}/roles/create`);
  await waitFor(`document.querySelector("#role-name")`, "create role form");
  await evaluate(helpers());
  await evaluate(`window.__e2e.setValue("#role-name", "e2e_operator")`);
  await evaluate(`window.__e2e.setValue("#role-display-name", "E2E Operator Role")`);
  await evaluate(`window.__e2e.setValue("#role-description", "Created by the verification run.")`);
  await evaluate(`
    (() => {
      const label = [...document.querySelectorAll("label")].find((node) =>
        node.textContent.includes("View Users"),
      );
      if (!label) throw new Error("View Users permission not found");
      const input = document.getElementById(label.htmlFor);
      if (!input) throw new Error("Permission checkbox not found");
      input.click();
      return true;
    })()
  `);
  await evaluate(`window.__e2e.clickText("Create role")`);
  await waitFor(
    `location.pathname.startsWith("/roles/") && document.body.innerText.includes("E2E Operator Role")`,
    "created role detail",
  );
  console.log("PASS role created with permission through the UI");
  await shot("05-role-detail");

  await navigate(`${BASE}/roles`);
  await waitFor(
    `document.body.innerText.includes("E2E Operator Role") && document.body.innerText.includes("Administrator")`,
    "roles list",
  );
  console.log("PASS roles list displays API data");
  await shot("06-roles");

  await navigate(`${BASE}/users`);
  await waitFor(
    `document.body.innerText.includes("E2E Operator") && document.body.innerText.includes("E2E Administrator")`,
    "users list",
  );
  console.log("PASS users list displays API data");
  await shot("07-users");

  await navigate(`${BASE}/permissions`);
  await waitFor(
    `document.body.innerText.includes("Read-only registry") && document.body.innerText.includes("users.view")`,
    "permission registry",
  );
  console.log("PASS permission registry is read-only API data");
  await shot("08-permissions");

  await navigate(`${BASE}/account`);
  await waitFor(
    `document.body.innerText.includes("Your account") && document.body.innerText.includes("Effective permissions")`,
    "account page",
  );
  console.log("PASS account page shows the authenticated identity");
  await shot("09-account");

  // Responsive shell.
  await send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await navigate(`${BASE}/dashboard`);
  await waitFor(`document.body.innerText.includes("Welcome back")`, "mobile dashboard");
  await shot("10-mobile-dashboard");
  console.log("PASS mobile dashboard renders");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false,
  });

  // Delete the verification user through its detail page.
  await navigate(`${BASE}/users`);
  await waitFor(`document.body.innerText.includes("E2E Operator")`, "users list for delete");
  await evaluate(`
    (() => {
      const link = [...document.querySelectorAll("a")].find((node) =>
        node.textContent.includes("E2E Operator"),
      );
      if (!link) throw new Error("User link not found");
      link.click();
    })()
  `);
  await sleep(900);
  await waitFor(
    `document.body.innerText.includes("Delete") && location.pathname.startsWith("/users/")`,
    "user detail for delete",
  );
  await evaluate(`window.__e2e.clickText("Delete")`);
  await sleep(400);
  await evaluate(`window.__e2e.clickText("Delete user")`);
  await waitFor(
    `location.pathname === "/users" && !document.body.innerText.includes("E2E Operator\\n")`,
    "user deletion",
  );
  console.log("PASS user deleted through the UI");

  // Delete the verification role.
  await navigate(`${BASE}/roles`);
  await waitFor(`document.body.innerText.includes("E2E Operator Role")`, "roles list for delete");
  await evaluate(`
    (() => {
      const link = [...document.querySelectorAll("a")].find((node) =>
        node.textContent.includes("E2E Operator Role"),
      );
      if (!link) throw new Error("Role link not found");
      link.click();
    })()
  `);
  await sleep(900);
  await waitFor(
    `location.pathname.startsWith("/roles/") && document.body.innerText.includes("E2E Operator Role")`,
    "role detail for delete",
  );
  await evaluate(`window.__e2e.clickText("Delete")`);
  await sleep(400);
  await evaluate(`window.__e2e.clickText("Delete role")`);
  await waitFor(`location.pathname === "/roles"`, "role deletion");
  console.log("PASS role deleted through the UI");

  // Logout must clear the client session and revoke the backend token.
  await evaluate(`
    (() => {
      const trigger = document.querySelector('[aria-label="Open account menu"]');
      if (!trigger) throw new Error("Account menu trigger missing");
      trigger.click();
    })()
  `);
  await sleep(400);
  await evaluate(`
    (() => {
      const item = [...document.querySelectorAll('[role="menuitem"]')].find((node) =>
        node.textContent.includes("Sign out"),
      );
      if (!item) throw new Error("Sign out item missing");
      item.click();
    })()
  `);
  await waitFor(`location.pathname === "/login"`, "logout redirect");
  console.log("PASS logout returns to login");
  await shot("11-login-after-logout");

  const sessionValue = await evaluate("sessionStorage.getItem('sonoscan.admin.session')");
  if (sessionValue !== null) throw new Error("Session storage was not cleared on logout");
  console.log("PASS logout clears the client session");

  await navigate(`${BASE}/dashboard`);
  await waitFor(`location.pathname === "/login"`, "protected route after logout");
  console.log("PASS protected route blocked after logout");

  if (session.pageErrors.length > 0) {
    throw new Error(`Page exceptions: ${session.pageErrors.join(" | ")}`);
  }
  if (session.consoleErrors.length > 0) {
    throw new Error(`Console errors: ${session.consoleErrors.join(" | ")}`);
  }
  console.log("PASS no uncaught page errors or console errors");

  session.socket.close();
  console.log(`Chrome ${version.Browser}`);
}

try {
  await run();
} catch (error) {
  console.error("E2E FAILED:", error.message);
  process.exitCode = 1;
} finally {
  chrome.kill("SIGTERM");
}
