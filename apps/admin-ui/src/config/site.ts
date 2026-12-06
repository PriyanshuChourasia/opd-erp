export const appConfig = {
  name: "Sonoscan Admin",
  descriptor: "Clinical administration",
  version: "0.2.0",
  supportEmail: "admin@sonoscan.local",
} as const;

/**
 * The Laravel API is expected at VITE_API_BASE_URL (for example
 * http://localhost:8100/api). Authentication uses Sanctum personal access
 * tokens carried as Bearer credentials; no cookie session is assumed.
 */
export const apiConfig = {
  baseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "/api",
  /** Client-side session lifetime; mirrors the backend token expiration (8 hours). */
  sessionTtlMs: 1000 * 60 * 60 * 8,
} as const;
