import { z } from "zod";

/**
 * Centralised environment configuration.
 *
 * `import.meta.env` is read once here and validated, so no other module touches
 * `import.meta.env` directly. `VITE_*` values are public by definition — never
 * put a secret in them.
 */
const rawEnv = {
  appName: import.meta.env.VITE_APP_NAME,
  apiMode: import.meta.env.VITE_API_MODE,
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL,
  apiTimeoutMs: import.meta.env.VITE_API_TIMEOUT_MS,
  supportPhone: import.meta.env.VITE_SUPPORT_PHONE,
  supportEmail: import.meta.env.VITE_SUPPORT_EMAIL,
};

const envSchema = z
  .object({
    VITE_APP_NAME: z.string().trim().min(1).default("Sonoscan"),
    VITE_API_MODE: z.enum(["mock", "api"]).default("mock"),
    VITE_API_BASE_URL: z.string().trim().default(""),
    VITE_API_TIMEOUT_MS: z.coerce.number().int().positive().max(120_000).default(15_000),
    VITE_SUPPORT_PHONE: z.string().trim().default(""),
    VITE_SUPPORT_EMAIL: z.string().trim().default(""),
  })
  .refine((value) => value.VITE_API_MODE !== "api" || value.VITE_API_BASE_URL.length > 0, {
    message: "VITE_API_BASE_URL is required when VITE_API_MODE=api",
    path: ["VITE_API_BASE_URL"],
  });

const parsed = envSchema.safeParse({
  VITE_APP_NAME: rawEnv.appName,
  VITE_API_MODE: rawEnv.apiMode,
  VITE_API_BASE_URL: rawEnv.apiBaseUrl,
  VITE_API_TIMEOUT_MS: rawEnv.apiTimeoutMs,
  VITE_SUPPORT_PHONE: rawEnv.supportPhone,
  VITE_SUPPORT_EMAIL: rawEnv.supportEmail,
});

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
  throw new Error(`[env] Invalid environment configuration — ${details}`);
}

const values = parsed.data;

export const env = {
  appName: values.VITE_APP_NAME,
  /** `mock` serves typed sample data; `api` calls `apiBaseUrl`. */
  apiMode: values.VITE_API_MODE,
  apiBaseUrl: values.VITE_API_BASE_URL,
  requestTimeoutMs: values.VITE_API_TIMEOUT_MS,
  supportPhone: values.VITE_SUPPORT_PHONE || "1800 000 0000",
  supportEmail: values.VITE_SUPPORT_EMAIL || "support@sonoscan.example",
  isMock: values.VITE_API_MODE === "mock",
} as const;
