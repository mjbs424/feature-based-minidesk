import { describe, expect, it } from "vite-plus/test";
import { ApiError, hasFieldErrors, normalizeApiError } from "@/shared/api/api-error";

describe("API error normalization", () => {
  it("preserves an already normalized error", () => {
    const error = new ApiError("CONFLICT", "Stale", 409);
    expect(normalizeApiError(error)).toBe(error);
    expect(hasFieldErrors(error)).toBe(false);
  });

  it("keeps contracted error fields and drops non-string entries", () => {
    const error = normalizeApiError(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "Check fields",
          fields: { title: "Required", count: 1 },
        },
      },
      new Response(null, { status: 422 }),
    );
    expect(error).toMatchObject({
      code: "VALIDATION_ERROR",
      status: 422,
      fields: { title: "Required" },
    });
    expect(error.fields).toEqual({ title: "Required" });
    expect(hasFieldErrors(error)).toBe(true);
  });

  it("uses stable fallback messages for service, HTTP and network failures", () => {
    expect(normalizeApiError(null, new Response(null, { status: 503 })).code).toBe(
      "SERVICE_UNAVAILABLE",
    );
    expect(normalizeApiError(null, new Response(null, { status: 404 })).code).toBe("HTTP_ERROR");
    expect(normalizeApiError(new TypeError("Failed to fetch")).code).toBe("NETWORK_ERROR");
  });
});
