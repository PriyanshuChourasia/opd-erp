import axios, { type AxiosRequestConfig } from "axios";

import { apiConfig } from "@/config/site";
import { toApiError } from "./errors";

let accessTokenProvider: (() => string | undefined) | undefined;
let unauthorizedHandler: (() => void) | undefined;

/**
 * Authentication state owns the token lifecycle. The API layer only asks for a
 * token; it never reads browser storage.
 */
export function setAccessTokenProvider(provider: () => string | undefined) {
  accessTokenProvider = provider;
}

export function setUnauthorizedHandler(handler: () => void) {
  unauthorizedHandler = handler;
}

function requestId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export const apiClient = axios.create({
  baseURL: apiConfig.baseUrl,
  withCredentials: false,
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
  (error: unknown) => {
    const apiError = toApiError(error);
    if (apiError.status === 401) {
      unauthorizedHandler?.();
    }
    return Promise.reject(apiError);
  },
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

export async function apiPut<T, TBody>(
  url: string,
  body: TBody,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await apiClient.put<T>(url, body, config);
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

/**
 * Multipart upload. Axios sets the boundary automatically, so callers must not
 * set a Content-Type header. Progress is reported as a 0–1 fraction.
 */
export async function apiUpload<T>(
  url: string,
  body: FormData,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await apiClient.post<T>(url, body, config);
  return response.data;
}

/** Multipart replacement (PUT) used when swapping a document's content. */
export async function apiUploadPut<T>(
  url: string,
  body: FormData,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await apiClient.put<T>(url, body, config);
  return response.data;
}

/**
 * Authenticated binary fetch used for secure previews and downloads. Blobs are
 * turned into short-lived object URLs by the caller and never persisted.
 */
export async function apiGetBlob(url: string, config?: AxiosRequestConfig): Promise<Blob> {
  const response = await apiClient.get<Blob>(url, { ...config, responseType: "blob" });
  return response.data;
}
