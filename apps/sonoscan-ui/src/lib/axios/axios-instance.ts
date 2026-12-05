import axios, { type AxiosInstance } from "axios";

import { env } from "@/config/env";
import { attachInterceptors } from "./axios-interceptors";

/**
 * The one HTTP client used by every service module.
 * Never create an Axios instance inside a component.
 */
function createHttpClient(): AxiosInstance {
  const instance = axios.create({
    baseURL: env.apiBaseUrl,
    timeout: env.requestTimeoutMs,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
  });

  attachInterceptors(instance);
  return instance;
}

export const httpClient = createHttpClient();
