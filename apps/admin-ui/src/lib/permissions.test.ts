import { describe, expect, it } from "vitest";

import { hasAllPermissions, hasAnyPermission, hasPermission, permissionLabel } from "./permissions";

describe("permission helpers", () => {
  const permissions = ["users.view", "roles.view", "users.roles.sync"];

  it("checks individual capabilities", () => {
    expect(hasPermission(permissions, "users.view")).toBe(true);
    expect(hasPermission(permissions, "users.delete")).toBe(false);
    expect(hasPermission(undefined, "users.view")).toBe(false);
    expect(hasPermission(["*"], "anything.at.all")).toBe(true);
  });

  it("checks any and all capabilities", () => {
    expect(hasAnyPermission(permissions, ["users.delete", "roles.view"])).toBe(true);
    expect(hasAllPermissions(permissions, ["users.view", "roles.view"])).toBe(true);
    expect(hasAllPermissions(permissions, ["users.view", "users.delete"])).toBe(false);
  });

  it("formats a permission for display", () => {
    expect(permissionLabel("users.roles.sync")).toBe("Users: Roles Sync");
  });
});
