import type { AdminDocument } from "@/features/documents/types";
import { fileExtension } from "./format";

/**
 * Saves an authorized blob to disk. Object URLs are short-lived and revoked
 * after the click, so document content is never exposed as a durable URL.
 */
export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noopener";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function documentFilename(document: AdminDocument): string {
  const candidate = (document.display_name?.trim() || document.original_filename).trim();
  if (!candidate) return `document.${document.extension || fileExtension(document.original_filename)}`;
  if (candidate.includes(".")) return candidate;
  return `${candidate}.${document.extension || fileExtension(document.original_filename)}`;
}
