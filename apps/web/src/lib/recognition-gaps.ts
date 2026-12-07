import type { ExclusionInput } from "@fileconcat/core";

interface Tried {
  included?: boolean;
  reason?: string;
  classification?: string;
  recognitionTried?: boolean;
}

/**
 * Unread scans and files that recognition opened but could not read. Neither
 * has a text entry, so include the path in the bundle's existing exclusions.
 * `listed` holds the paths that already have a status.
 */
export function recognitionGaps(
  unread: readonly { path: string }[],
  validations: Readonly<Record<string, Tried | undefined>>,
  listed: ReadonlySet<string>,
): ExclusionInput[] {
  const gaps: ExclusionInput[] = [];
  for (const { path } of unread) {
    const v = validations[path];
    if (listed.has(path) || !v || v.included) continue;
    if (!v.recognitionTried && v.reason !== "No extractable text") continue;
    gaps.push({ path, reason: v.reason, included: false, classification: v.classification });
  }
  return gaps;
}
