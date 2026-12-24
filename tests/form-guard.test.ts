import { test } from "node:test";
import assert from "node:assert/strict";
import { MAX_TOKEN_AGE_MS, countLinks, formTokenAge, guardForm, issueFormToken } from "@/lib/form-guard";

process.env.AUTH_SECRET ??= "test-secret-for-form-guard";
delete process.env.RECAPTCHA_SECRET_KEY;

const now = Date.now();
const request = (origin?: string) =>
  new Request("http://localhost:3000/api/contact", {
    method: "POST",
    headers: { host: "localhost:3000", ...(origin ? { origin } : {}) },
  });

test("a token issued here verifies; forged, malformed and expired ones don't", () => {
  const token = issueFormToken(now - 5_000);
  assert.ok((formTokenAge(token, now) ?? 0) >= 5_000);
  assert.equal(formTokenAge(token.replace(/.$/, (c) => (c === "A" ? "B" : "A")), now), null);
  assert.equal(formTokenAge("123.abc", now), null);
  assert.equal(formTokenAge(undefined, now), null);
  assert.equal(formTokenAge(issueFormToken(now - MAX_TOKEN_AGE_MS - 1), now), null);
});

test("links are counted", () => {
  assert.equal(countLinks("see https://a.example and www.b.example and http://c"), 3);
  assert.equal(countLinks("10 MW plant in Jodhpur"), 0);
});

test("a real visitor passes", async () => {
  const result = await guardForm(request("http://localhost:3000"), "10.0.0.1", {
    formToken: issueFormToken(Date.now() - 10_000),
    action: "contact",
    text: "Need a weather station for a 10 MW plant",
  });
  assert.deepEqual(result, { ok: true });
});

test("bots are dropped silently: honeypot, instant fill, link stuffing", async () => {
  const fresh = issueFormToken(Date.now() - 10_000);
  for (const fields of [
    { honeypot: "http://spam", formToken: fresh, action: "contact", text: "hello there" },
    { formToken: issueFormToken(Date.now()), action: "contact", text: "hello there" },
    { formToken: fresh, action: "contact", text: "http://a http://b http://c http://d" },
  ]) {
    assert.deepEqual(await guardForm(request(), "10.0.0.2", fields), { ok: false, silent: true });
  }
});

test("missing tokens and other websites are refused with a message", async () => {
  const missing = await guardForm(request(), "10.0.0.3", { action: "contact", text: "hello there" });
  assert.equal(missing.ok, false);
  assert.equal(!missing.ok && !missing.silent && missing.status, 400);
  const foreign = await guardForm(request("https://evil.example"), "10.0.0.3", {
    formToken: issueFormToken(Date.now() - 10_000),
    action: "contact",
    text: "hello there",
  });
  assert.equal(!foreign.ok && !foreign.silent && foreign.status, 403);
});

test("a server without AUTH_SECRET answers 503 with a contact route, not 'expired'", async () => {
  const saved = process.env.AUTH_SECRET;
  const savedAlt = process.env.FORM_TOKEN_SECRET;
  delete process.env.AUTH_SECRET;
  delete process.env.FORM_TOKEN_SECRET;
  try {
    const result = await guardForm(request(), "10.0.0.9", { formToken: "1.x", action: "contact", text: "hello there" });
    assert.equal(!result.ok && !result.silent && result.status, 503);
    assert.match(!result.ok && !result.silent ? result.error : "", /temporarily unavailable/);
  } finally {
    if (saved !== undefined) process.env.AUTH_SECRET = saved;
    if (savedAlt !== undefined) process.env.FORM_TOKEN_SECRET = savedAlt;
  }
});
