import axios from "axios";
import { isRecord } from "@/lib/utils";
import type { ApiErrorBody } from "@/types/api";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: Record<string, string[]>;
  readonly requestId?: string;

  constructor(options: {
    message: string;
    status?: number;
    code?: string;
    details?: Record<string, string[]>;
    requestId?: string;
  }) {
    super(options.message);
    this.name = "ApiError";
    this.status = options.status ?? 0;
    this.code = options.code ?? "unexpected_error";
    this.details = options.details;
    this.requestId = options.requestId;
  }
}

function readErrorBody(value: unknown): ApiErrorBody | null {
  if (!isRecord(value)) return null;
  return {
    code: typeof value.code === "string" ? value.code : undefined,
    message: typeof value.message === "string" ? value.message : undefined,
    details: isRecord(value.details) ? (value.details as Record<string, string[]>) : undefined,
    requestId: typeof value.requestId === "string" ? value.requestId : undefined,
  };
}

const STATUS_MESSAGES: Record<number, string> = {
  400: "The request could not be completed.",
  401: "Your session has expired. Sign in again to continue.",
  403: "You do not have permission to perform this action.",
  404: "The requested resource could not be found.",
  409: "That change conflicts with the current state.",
  422: "Some fields need your attention.",
  429: "Too many requests. Please wait a moment and try again.",
  500: "The server could not complete the request.",
  503: "The service is temporarily unavailable.",
};

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (axios.isAxiosError(error)) {
    const status = error.response?.status ?? 0;
    const body = readErrorBody(error.response?.data);
    return new ApiError({
      status,
      code: body?.code ?? (status ? `http_${status}` : "network_error"),
      message:
        body?.message ??
        STATUS_MESSAGES[status] ??
        (status ? "The request could not be completed." : "The API is not reachable."),
      details: body?.details,
      requestId: body?.requestId,
    });
  }

  return new ApiError({
    message: "Something unexpected happened. Please try again.",
    code: "unexpected_error",
  });
}
