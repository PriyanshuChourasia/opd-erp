import { AxiosError, type AxiosResponse } from "axios";
import { describe, expect, it } from "vitest";

import { ApiError, toApiError } from "./errors";

function axiosErrorWith(status: number, data: unknown): AxiosError {
  const response = {
    status,
    statusText: "",
    data,
    headers: {},
    config: {},
  } as AxiosResponse;

  return new AxiosError("Request failed", "ERR_BAD_RESPONSE", undefined, undefined, response);
}

describe("toApiError", () => {
  it("extracts Laravel validation errors and field messages", () => {
    const error = toApiError(
      axiosErrorWith(422, {
        status: "error",
        message: "The given data was invalid.",
        errors: { email: ["The email has already been taken."] },
      }),
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(422);
    expect(error.message).toBe("The email has already been taken.");
    expect(error.fieldError("email")).toBe("The email has already been taken.");
  });

  it("uses the backend message for non-validation failures", () => {
    const error = toApiError(
      axiosErrorWith(403, {
        status: "error",
        code: "SELF_ROLE_CHANGE_NOT_ALLOWED",
        message: "You cannot modify your own roles.",
      }),
    );

    expect(error.message).toBe("You cannot modify your own roles.");
    expect(error.code).toBe("SELF_ROLE_CHANGE_NOT_ALLOWED");
  });

  it("maps a missing response to a network error", () => {
    const error = toApiError(new AxiosError("Network Error", "ERR_NETWORK"));

    expect(error.status).toBe(0);
    expect(error.code).toBe("network_error");
    expect(error.message).toMatch(/not reachable/i);
  });
});
