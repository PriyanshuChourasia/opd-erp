export const appConfig = {
  name: "Admin",
  descriptor: "Control plane",
  version: "0.1.0",
  supportEmail: "admin@example.test",
} as const;

export type ApiMode = "mock" | "http";

export const apiConfig = {
  mode: (import.meta.env.VITE_API_MODE === "http" ? "http" : "mock") as ApiMode,
  baseUrl: import.meta.env.VITE_API_BASE_URL ?? "/api",
  demoAuth: import.meta.env.VITE_DEMO_AUTH !== "false",
} as const;

export const isMockMode = apiConfig.mode === "mock";
