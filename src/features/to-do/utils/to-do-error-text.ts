import { ApiError } from "@/shared/api/api-error";

const taskErrorMessages: Record<string, string> = {
  CONFLICT: "This task changed elsewhere. Open it again to review the latest version.",
  FOCUS_PRIORITY_LIMIT: "Only three incomplete tasks can be Focus priorities.",
  RATE_LIMITED: "Too many requests. Wait a moment and try again.",
  NOT_FOUND: "This task is no longer available. The list has been refreshed.",
};

function serviceErrorText(status: number) {
  return `The task service is temporarily unavailable (HTTP ${status}). Try again shortly.`;
}

function unknownErrorText(error: unknown): string {
  if (!(error instanceof Error)) return "Something went wrong. Try again.";
  if (/failed to fetch|networkerror/i.test(error.message)) {
    return "Could not connect to the task service. Check that it is running and try again.";
  }
  return error.message;
}

function taskApiErrorText(error: ApiError) {
  if (error.status && error.status >= 500) return serviceErrorText(error.status);
  return taskErrorMessages[error.code] ?? error.message;
}

export function taskErrorText(error: unknown): string {
  return error instanceof ApiError ? taskApiErrorText(error) : unknownErrorText(error);
}
