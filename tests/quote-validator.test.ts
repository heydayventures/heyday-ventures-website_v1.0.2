import { test } from "node:test";
import assert from "node:assert/strict";
import { QuoteRequestSchema, quoteFieldError, quoteFieldErrors } from "@/lib/validators/quote";

const valid = {
  name: "Asha Verma",
  email: "asha.verma@solarco.in",
  company: "SolarCo",
  phone: "+91 98100 00000",
  message: "Need two stations for a 10 MW plant.",
};

test("a normal request passes, with or without the optional fields", () => {
  assert.deepEqual(quoteFieldErrors(valid), {});
  assert.deepEqual(quoteFieldErrors({ ...valid, company: "", phone: "" }), {});
  assert.deepEqual(quoteFieldErrors({ ...valid, name: "José O'Neil-Kumar" }), {});
});

test("each field explains what is wrong", () => {
  const errors = quoteFieldErrors({ name: "A", email: "asha@solarco", company: "x".repeat(200), phone: "12ab", message: "hi" });
  assert.match(errors.name ?? "", /full name/);
  assert.match(errors.email ?? "", /valid email/);
  assert.match(errors.company ?? "", /under/);
  assert.match(errors.phone ?? "", /digits/);
  assert.match(errors.message ?? "", /at least 12/);
});

test("phone numbers need 7 to 15 digits", () => {
  assert.equal(quoteFieldError("phone", "12345"), "A phone number has 7–15 digits.");
  assert.equal(quoteFieldError("phone", "+91 (11) 4000-1234"), undefined);
  assert.ok(quoteFieldError("phone", "1".repeat(16)));
});

test("names with digits or markup are refused", () => {
  assert.ok(quoteFieldError("name", "<script>"));
  assert.ok(quoteFieldError("name", "R2D2"));
});

test("the server schema checks lines and quantities", () => {
  const line = { productId: "smp-10x", sku: "SMP10X", name: "SMP 10X", quantity: 2 };
  assert.equal(QuoteRequestSchema.safeParse({ ...valid, lines: [line] }).success, true);
  assert.equal(QuoteRequestSchema.safeParse({ ...valid, lines: [] }).success, false);
  assert.equal(QuoteRequestSchema.safeParse({ ...valid, lines: [{ ...line, quantity: 0 }] }).success, false);
  assert.equal(QuoteRequestSchema.safeParse({ ...valid, lines: [{ ...line, quantity: 1000 }] }).success, false);
});
