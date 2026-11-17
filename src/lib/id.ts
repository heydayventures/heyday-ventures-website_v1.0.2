import { randomBytes } from "crypto";

/** Lightweight cuid-like id without extra deps. */
export function createId() {
  return `m${Date.now().toString(36)}${randomBytes(6).toString("hex")}`;
}
