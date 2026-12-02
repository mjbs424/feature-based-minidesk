export class ApiError extends Error {
  readonly code: string;
  readonly status?: number;
  readonly fields?: Record<string, string>;

  constructor(code: string, message: string, status?: number, fields?: Record<string, string>) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.fields = fields;
  }
}

export function hasFieldErrors(error: unknown): error is ApiError {
  return error instanceof ApiError && Boolean(error.fields);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function httpFailure(status?: number): ApiError {
  if (status && status >= 500) {
    return new ApiError(
      "SERVICE_UNAVAILABLE",
      `The service is temporarily unavailable (HTTP ${status}). Try again shortly.`,
      status,
    );
  }
  if (status)
    return new ApiError("HTTP_ERROR", `The request failed (HTTP ${status}). Try again.`, status);
  return new ApiError(
    "NETWORK_ERROR",
    "Could not connect to the service. Check that it is running and try again.",
  );
}

function isStringEntry(entry: [string, unknown]): entry is [string, string] {
  return typeof entry[1] === "string";
}

function errorFields(value: unknown): Record<string, string> | undefined {
  if (!isRecord(value)) return undefined;
  return Object.fromEntries(Object.entries(value).filter(isStringEntry));
}

function errorFromEnvelope(value: unknown, status?: number): ApiError | null {
  if (!isRecord(value)) return null;
  const envelope = value.error;
  if (!isRecord(envelope)) return null;
  if (!isErrorEnvelope(envelope)) return null;
  return new ApiError(envelope.code, envelope.message, status, errorFields(envelope.fields));
}

function isErrorEnvelope(value: Record<string, unknown>): value is Record<string, unknown> & {
  code: string;
  message: string;
} {
  return typeof value.code === "string" && typeof value.message === "string";
}

function serverFailure(status?: number): ApiError | null {
  return status && status >= 500 ? httpFailure(status) : null;
}

function responseFailure(error: unknown, status?: number): ApiError {
  return serverFailure(status) ?? errorFromEnvelope(error, status) ?? httpFailure(status);
}

export function normalizeApiError(error: unknown, response?: Response): ApiError {
  if (error instanceof ApiError) return error;
  return responseFailure(error, response?.status);
}
