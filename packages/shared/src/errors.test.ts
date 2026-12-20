import { describe, expect, it } from "vitest";
import { isPlutoError, PlutoError } from "./errors.js";

describe("PlutoError", () => {
  // Test 1: Normal error with only required fields
  it("sets code, name, and safe defaults when optional fields are omitted", () => {
    const err = new PlutoError("Missing API key", {
      code: "CONFIG_INVALID"
    });

    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(PlutoError);
    expect(err.name).toBe("PlutoError");
    expect(err.message).toBe("Missing API key");
    expect(err.code).toBe("CONFIG_INVALID");
    expect(err.retryable).toBe(false);
    expect(err.details).toBeUndefined();
    expect(err.cause).toBeUndefined();
  });

  // Test 2: Passing all optional fields (retryable, details, cause)
  it("preserves retryable, details, and cause when provided", () => {
    const rootCause = new Error("HTTP 429");
    const err = new PlutoError("Rate limited by provider", {
      code: "PROVIDER_ERROR",
      retryable: true,
      details: { status: 429 },
      cause: rootCause
    });

    expect(err.code).toBe("PROVIDER_ERROR");
    expect(err.retryable).toBe(true);
    expect(err.details).toEqual({ status: 429 });
    expect(err.cause).toBe(rootCause);
  });

  // Test 3: Checking our type guard on valid and invalid values
  it("identifies PlutoError instances safely with isPlutoError", () => {
    const plutoErr = new PlutoError("Blocked", { code: "POLICY_DENIED" });

    expect(isPlutoError(plutoErr)).toBe(true);
    expect(isPlutoError(new Error("plain"))).toBe(false);
    expect(isPlutoError("just a string")).toBe(false);
    expect(isPlutoError(null)).toBe(false);
    expect(isPlutoError(undefined)).toBe(false);
  });
});
