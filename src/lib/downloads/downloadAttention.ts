export type DownloadAttentionBucket =
  | "failed"
  | "in_progress"
  | "ok"
  | "unknown";

export type DownloadAttentionFilter =
  | "all"
  | "needs_attention"
  | "in_progress"
  | "failed";

export type DownloadErrorHandlerEntry = {
  Message?: string;
  Type?: string;
  Chunk?: number | null;
  Frame?: number | null;
  Explanation?: string | null;
};

export const GENERIC_CREATOR_VIDEO_USER_ERROR_MESSAGE =
  "We encountered an issue while rendering your video.";

export const GENERIC_CREATOR_IMAGE_USER_ERROR_MESSAGE =
  "We encountered an issue while rendering your image.";

export function isGenericCreatorUserErrorMessage(
  userErrorMessage: string | null | undefined,
): boolean {
  const trimmed = userErrorMessage?.trim();
  if (!trimmed) {
    return false;
  }
  return (
    trimmed === GENERIC_CREATOR_VIDEO_USER_ERROR_MESSAGE ||
    trimmed === GENERIC_CREATOR_IMAGE_USER_ERROR_MESSAGE
  );
}

function parseErrorHandlerEntry(entry: unknown): DownloadErrorHandlerEntry | null {
  if (!entry || typeof entry !== "object") {
    return null;
  }
  return entry as DownloadErrorHandlerEntry;
}

/** All non-empty errorHandler rows with message text (e.g. Remotion Lambda stitcher detail). */
export function extractErrorHandlerDetails(
  errorHandler: unknown,
): Array<{
  type: string | null;
  message: string;
  chunk: number | null;
  frame: number | null;
  explanation: string | null;
}> {
  if (!Array.isArray(errorHandler)) {
    return [];
  }
  const details: Array<{
    type: string | null;
    message: string;
    chunk: number | null;
    frame: number | null;
    explanation: string | null;
  }> = [];
  for (const raw of errorHandler) {
    const entry = parseErrorHandlerEntry(raw);
    if (!entry) {
      continue;
    }
    const message = entry.Message?.trim();
    if (!message) {
      continue;
    }
    details.push({
      type: entry.Type?.trim() ?? null,
      message,
      chunk: typeof entry.Chunk === "number" ? entry.Chunk : null,
      frame: typeof entry.Frame === "number" ? entry.Frame : null,
      explanation: entry.Explanation?.trim() ?? null,
    });
  }
  return details;
}

export type DownloadAttentionErrorDisplay = {
  /** Shown when UserErrorMessage is a specific (non-boilerplate) message. */
  memberSummary: string | null;
  /** Shown when Creator used the generic member-safe line but Lambda left detail in errorHandler. */
  genericMemberSummary: string | null;
  technicalDetails: ReturnType<typeof extractErrorHandlerDetails>;
  /** Best single line for compact tables (unchanged semantics for custom user messages). */
  primaryLine: string | null;
};

export function resolveDownloadAttentionErrorDisplay(
  userErrorMessage: string | null | undefined,
  errorHandler: unknown,
): DownloadAttentionErrorDisplay {
  const technicalDetails = extractErrorHandlerDetails(errorHandler);
  const genericMemberSummary = isGenericCreatorUserErrorMessage(userErrorMessage)
    ? userErrorMessage!.trim()
    : null;
  const trimmedUser = userErrorMessage?.trim();
  const memberSummary =
    trimmedUser && !isGenericCreatorUserErrorMessage(trimmedUser)
      ? trimmedUser
      : null;
  const primaryLine = resolveDownloadPrimaryErrorMessage(
    userErrorMessage,
    errorHandler,
  );
  return {
    memberSummary,
    genericMemberSummary,
    technicalDetails,
    primaryLine,
  };
}

export interface DownloadAttentionInput {
  hasError: boolean | null;
  hasBeenProcessed: boolean;
  errorHandler?: unknown;
}

export function hasNonEmptyErrorHandler(errorHandler: unknown): boolean {
  return Array.isArray(errorHandler) && errorHandler.length > 0;
}

export function isDownloadFailed(input: DownloadAttentionInput): boolean {
  if (input.hasError === true) {
    return true;
  }
  return hasNonEmptyErrorHandler(input.errorHandler);
}

export function classifyDownloadAttention(
  input: DownloadAttentionInput,
): DownloadAttentionBucket {
  if (isDownloadFailed(input)) {
    return "failed";
  }
  if (!input.hasBeenProcessed) {
    return "in_progress";
  }
  if (input.hasBeenProcessed && input.hasError === false) {
    return "ok";
  }
  return "unknown";
}

export function downloadMatchesAttentionFilter(
  bucket: DownloadAttentionBucket,
  filter: DownloadAttentionFilter,
): boolean {
  switch (filter) {
    case "all":
      return true;
    case "failed":
      return bucket === "failed";
    case "in_progress":
      return bucket === "in_progress";
    case "needs_attention":
      return bucket === "failed" || bucket === "in_progress";
    default:
      return true;
  }
}

/** Primary operator-facing error: UserErrorMessage, then first non-empty errorHandler Message. */
export function resolveDownloadPrimaryErrorMessage(
  userErrorMessage: string | null | undefined,
  errorHandler: unknown,
): string | null {
  const trimmedUser = userErrorMessage?.trim();
  if (trimmedUser && !isGenericCreatorUserErrorMessage(trimmedUser)) {
    return trimmedUser;
  }
  if (!Array.isArray(errorHandler)) {
    return null;
  }
  for (const entry of errorHandler) {
    if (
      entry &&
      typeof entry === "object" &&
      "Message" in entry &&
      typeof (entry as DownloadErrorHandlerEntry).Message === "string"
    ) {
      const message = (entry as DownloadErrorHandlerEntry).Message?.trim();
      if (message) {
        return message;
      }
    }
  }
  return null;
}

export function extractErrorHandlerTypes(
  errorHandler: unknown,
): string[] {
  if (!Array.isArray(errorHandler)) {
    return [];
  }
  const types = new Set<string>();
  for (const entry of errorHandler) {
    if (
      entry &&
      typeof entry === "object" &&
      "Type" in entry &&
      typeof (entry as DownloadErrorHandlerEntry).Type === "string"
    ) {
      const type = (entry as DownloadErrorHandlerEntry).Type?.trim();
      if (type) {
        types.add(type);
      }
    }
  }
  return [...types];
}

/** Fleet row badge: prefer CMS `attention`, else classify from flags. */
export function resolveFleetQueueRowAttention(row: {
  attention?: DownloadAttentionBucket | null;
  hasError: boolean | null;
  hasBeenProcessed: boolean;
  errorHandler?: unknown;
}): DownloadAttentionBucket {
  if (
    row.attention === "failed" ||
    row.attention === "in_progress" ||
    row.attention === "ok" ||
    row.attention === "unknown"
  ) {
    return row.attention;
  }
  return classifyDownloadAttention({
    hasError: row.hasError,
    hasBeenProcessed: row.hasBeenProcessed,
    errorHandler: row.errorHandler,
  });
}

export function downloadAttentionLabel(
  bucket: DownloadAttentionBucket,
): string {
  switch (bucket) {
    case "failed":
      return "Failed";
    case "in_progress":
      return "In progress";
    case "ok":
      return "OK";
    case "unknown":
      return "Unknown";
  }
}
