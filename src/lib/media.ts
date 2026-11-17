import { promises as fs } from "fs";
import path from "path";
import { createId } from "@/lib/id";
import {
  ALLOWED_MIME,
  EXT_BY_MIME,
  MAX_UPLOAD_BYTES,
} from "@/lib/media-constants";

export { ALLOWED_MIME, MAX_UPLOAD_BYTES };

export function getMediaRoot() {
  if (process.env.MEDIA_ROOT?.trim()) {
    return path.resolve(process.env.MEDIA_ROOT.trim());
  }
  // Local default: repo/.media_uploads (gitignored)
  // Production should set MEDIA_ROOT to ../heyday_media_uploads absolute path
  return path.resolve(process.cwd(), ".media_uploads");
}

export async function ensureMediaRoot() {
  const root = getMediaRoot();
  await fs.mkdir(root, { recursive: true });
  return root;
}

/** Reject path traversal; only allow bare filenames under MEDIA_ROOT. */
export function resolveSafeMediaPath(filename: string) {
  const root = getMediaRoot();
  const base = path.basename(filename);
  if (!base || base !== filename || base.includes("\0")) {
    return null;
  }
  const resolved = path.resolve(root, base);
  const relative = path.relative(root, resolved);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    return null;
  }
  return { root, base, resolved };
}

export function publicUploadUrl(storedName: string) {
  return `/api/uploads/${encodeURIComponent(storedName)}`;
}

export function extensionForMime(mimeType: string) {
  return EXT_BY_MIME[mimeType] ?? "";
}

export function makeStoredName(mimeType: string) {
  return `${createId()}${extensionForMime(mimeType)}`;
}
