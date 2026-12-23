import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CONSENT_COOKIE,
  CONSENT_MAX_AGE_DAYS,
  consentCookieString,
  makeChoice,
  parseConsent,
  readConsentCookie,
  serializeConsent,
} from "@/lib/consent";

const now = new Date("2026-12-22T10:00:00.000Z");

test("a choice survives the round trip through the cookie", () => {
  const choice = makeChoice({ analytics: true, marketing: false }, "settings", now);
  assert.deepEqual(parseConsent(serializeConsent(choice), now), choice);
});

test("optional categories are off unless chosen", () => {
  const choice = makeChoice({ analytics: false, marketing: false }, "banner", now);
  const parsed = parseConsent(serializeConsent(choice), now);
  assert.equal(parsed?.analytics, false);
  assert.equal(parsed?.marketing, false);
});

test("missing, malformed, outdated and expired values ask again", () => {
  assert.equal(parseConsent(undefined), null);
  assert.equal(parseConsent("garbage"), null);
  assert.equal(parseConsent(encodeURIComponent("0|2026-12-22T10:00:00.000Z|1|1|banner"), now), null);
  const old = makeChoice({ analytics: true, marketing: true }, "banner", new Date("2026-01-01T00:00:00Z"));
  const later = new Date(new Date(old.decidedAt).getTime() + (CONSENT_MAX_AGE_DAYS + 1) * 86_400_000);
  assert.equal(parseConsent(serializeConsent(old), later), null);
});

test("the cookie is first party, site-wide, Lax and Secure on HTTPS", () => {
  const value = consentCookieString(makeChoice({ analytics: false, marketing: false }, "banner", now), true);
  assert.match(value, new RegExp(`^${CONSENT_COOKIE}=`));
  assert.match(value, /Path=\//);
  assert.match(value, /SameSite=Lax/);
  assert.match(value, /Secure/);
  assert.doesNotMatch(value, /Domain=/);
});

test("the consent cookie is found among others", () => {
  const raw = serializeConsent(makeChoice({ analytics: true, marketing: true }, "banner", now));
  assert.equal(readConsentCookie(`a=1; ${CONSENT_COOKIE}=${raw}; b=2`), raw);
  assert.equal(readConsentCookie("a=1"), null);
});
