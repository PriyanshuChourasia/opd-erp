import { isAxiosError } from "axios";

/** Shape of an error body returned by the (future) Sonoscan API. */
export interface ApiErrorBody {
  message?: string;
  code?: string;
  errors?: Record<string, string[]>;
}

export class ApiError extends Error {
  readonly status: number | undefined;
  readonly code: string | undefined;
  readonly fieldErrors: Record<string, string[]> | undefined;

  constructor(
    message: string,
    options: {
      status?: number;
      code?: string;
      fieldErrors?: Record<string, string[]>;
    } = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = options.status;
    this.code = options.code;
    this.fieldErrors = options.fieldErrors;
  }
}

function readBody(payload: unknown): ApiErrorBody {
  if (payload && typeof payload === "object") {
    return payload as ApiErrorBody;
  }
  return {};
}

/** Turn anything thrown by Axios (or elsewhere) into one typed error. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (isAxiosError(error)) {
    const body = readBody(error.response?.data);
    const status = error.response?.status;
    const fallback =
      status === undefined
        ? "We couldn't reach the Sonoscan service. Check your connection and try again."
        : `The request failed (${status}). Please try again.`;

    return new ApiError(body.message ?? fallback, {
      status,
      code: body.code ?? error.code,
      fieldErrors: body.errors,
    });
  }

  return new ApiError(
    error instanceof Error ? error.message : "Something went wrong. Please try again.",
  );
}
