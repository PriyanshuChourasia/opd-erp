import type { AxiosInstance, InternalAxiosRequestConfig } from "axios";

import { ApiError, toApiError } from "./axios-types";

/**
 * Request interceptor: tags every call so a future gateway can trace it.
 * No credentials are injected — this build has no authentication backend.
 */
function attachRequestId(config: InternalAxiosRequestConfig) {
  config.headers.set("X-Client", "sonoscan-ui");
  return config;
}

/**
 * Response interceptor: normalise every failure into `ApiError`.
 * Callers therefore only ever handle one error type.
 */
function toTypedError(error: unknown) {
  return Promise.reject(toApiError(error));
}

export function attachInterceptors(instance: AxiosInstance) {
  instance.interceptors.request.use(attachRequestId);
  instance.interceptors.response.use((response) => response, toTypedError);
}

export { ApiError };
