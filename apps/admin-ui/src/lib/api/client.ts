import axios, { type AxiosRequestConfig } from "axios";

import { apiConfig } from "@/config/site";
import { toApiError } from "./errors";

let accessTokenProvider: (() => string | undefined) | undefined;

/**
 * Auth state owns the token lifecycle. The API layer only asks for a token;
 * it never reads browser storage. In the eventual cookie-session architecture
 * this provider can remain unset and `withCredentials` carries the session.
 */
export function setAccessTokenProvider(provider: () => string | undefined) {
  accessTokenProvider = provider;
}

export function clearAccessTokenProvider() {
  accessTokenProvider = undefined;
}

function requestId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export const apiClient = axios.create({
  baseURL: apiConfig.baseUrl,
  withCredentials: true,
  timeout: 20_000,
  headers: {
    Accept: "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = accessTokenProvider?.();
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  config.headers.set("X-Request-Id", requestId());
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(toApiError(error)),
);

export async function apiGet<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const response = await apiClient.get<T>(url, config);
  return response.data;
}

export async function apiPost<T, TBody>(
  url: string,
  body: TBody,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await apiClient.post<T>(url, body, config);
  return response.data;
}

export async function apiPatch<T, TBody>(
  url: string,
  body: TBody,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await apiClient.patch<T>(url, body, config);
  return response.data;
}

export async function apiDelete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const response = await apiClient.delete<T>(url, config);
  return response.data;
}
