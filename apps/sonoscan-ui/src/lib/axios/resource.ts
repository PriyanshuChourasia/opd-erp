import { env } from "@/config/env";
import { httpClient } from "./axios-instance";

/**
 * The single seam between the UI and a backend.
 *
 * With `VITE_API_MODE=mock`, callers receive the typed sample payload in
 * `src/data` after a short latency, so loading states are real. With
 * `VITE_API_MODE=api`, the same call goes to `VITE_API_BASE_URL`. UI code never
 * has to know which mode is active.
 */
const SAMPLE_LATENCY_MS = 320;

type ResourceParams = Record<string, string | number | boolean | undefined>;

interface ResourceOptions {
  params?: ResourceParams;
}

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function fetchResource<T>(
  path: string,
  sample: T,
  options: ResourceOptions = {},
): Promise<T> {
  if (env.isMock) {
    await wait(SAMPLE_LATENCY_MS);
    return sample;
  }

  const response = await httpClient.get<T>(path, { params: options.params });
  return response.data;
}

export async function submitResource<TResponse, TPayload>(
  path: string,
  payload: TPayload,
  sampleResponse: TResponse,
): Promise<TResponse> {
  if (env.isMock) {
    await wait(SAMPLE_LATENCY_MS * 2);
    return sampleResponse;
  }

  const response = await httpClient.post<TResponse>(path, payload);
  return response.data;
}
