/**
 * Produces user-friendly error messages for display.
 * Raw errors are for logs/monitoring only - never shown to users.
 */

export type ErrorResponseDto = {
  status?: number;
  message?: string;
  error?: string;
};

export type UserFriendlyError = {
  message: string;
  raw?: string;
};

/**
 * Maps known technical error patterns to user-friendly messages.
 * Add patterns as needed.
 */
const FRIENDLY_MAP: Array<{ pattern: RegExp | string; message: string }> = [
  { pattern: /projectId|project id/i, message: "Push notifications need setup. Please try again later." },
  { pattern: /network|fetch failed|failed to fetch/i, message: "Check your connection and try again." },
  { pattern: /timeout|timed out|took too long|AbortError/i, message: "Request took too long. Please try again." },
  { pattern: /unauthorized|401/i, message: "Session expired. Please sign in again." },
  { pattern: /forbidden|403/i, message: "You don't have access to do this." },
  { pattern: /not found|404/i, message: "This item was not found." },
  { pattern: /server error|500|502|503/i, message: "Something went wrong. Please try again later." },
];

const DEFAULT_MESSAGE = "Something went wrong. Please try again later.";

/**
 * Converts an unknown error into a user-friendly message.
 * Use `message` in the UI; use `raw` only for logging/monitoring.
 */
export function toUserFriendlyError(error: unknown): UserFriendlyError {
  const raw = error instanceof Error ? error.message : String(error ?? "Unknown error");

  // If it looks like our API ErrorResponse DTO (has status or error), prefer its message when safe
  const hasApiShape = error && typeof error === "object" && ("status" in error || "error" in error);
  if (hasApiShape && "message" in error && typeof (error as { message?: string }).message === "string") {
    const apiMsg = (error as { message: string }).message;
    if (apiMsg.length < 120 && !apiMsg.includes("projectId") && !apiMsg.includes("EXPO_")) {
      return { message: apiMsg, raw };
    }
  }

  for (const { pattern, message } of FRIENDLY_MAP) {
    const matches = typeof pattern === "string" ? raw.includes(pattern) : pattern.test(raw);
    if (matches) return { message, raw };
  }

  return { message: DEFAULT_MESSAGE, raw };
}

/**
 * Parses a response body as ErrorResponse DTO.
 * Returns null if body is not valid ErrorResponse.
 */
export function parseErrorResponse(body: string): ErrorResponseDto | null {
  try {
    const parsed = JSON.parse(body) as Record<string, unknown>;
    if (parsed && typeof parsed === "object") {
      return {
        status: typeof parsed.status === "number" ? parsed.status : undefined,
        message: typeof parsed.message === "string" ? parsed.message : undefined,
        error: typeof parsed.error === "string" ? parsed.error : undefined,
      };
    }
  } catch {
    // ignore
  }
  return null;
}
