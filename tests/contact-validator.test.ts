import { test } from "node:test";
import assert from "node:assert/strict";
import { ContactSchema, composeContactMessage, contactTopicLabel } from "@/lib/validators/contact";

const valid = { name: "Asha", email: "asha@example.com", message: "Need a quote for a 10 MW site." };

test("accepts a normal enquiry", () => {
  assert.equal(ContactSchema.safeParse(valid).success, true);
});

test("rejects bad email, short message and unknown topic", () => {
  assert.equal(ContactSchema.safeParse({ ...valid, email: "not-an-email" }).success, false);
  assert.equal(ContactSchema.safeParse({ ...valid, message: "hi" }).success, false);
  assert.equal(ContactSchema.safeParse({ ...valid, topic: "free-money" }).success, false);
});

test("rejects phone numbers with letters or markup", () => {
  assert.equal(ContactSchema.safeParse({ ...valid, phone: "+91 98100 00000" }).success, true);
  assert.equal(ContactSchema.safeParse({ ...valid, phone: "<script>" }).success, false);
});

test("the form token and honeypot travel with the enquiry", () => {
  const parsed = ContactSchema.parse({ ...valid, website: "http://spam.example", formToken: "1.abc" });
  assert.equal(parsed.website, "http://spam.example");
  assert.equal(parsed.formToken, "1.abc");
  assert.equal(contactTopicLabel("demo"), "Product demo");
  assert.equal(contactTopicLabel(null), null);
});

test("topic and phone lead the stored message", () => {
  const parsed = ContactSchema.parse({ ...valid, topic: "demo", phone: "+91 11 0000 0000" });
  assert.equal(
    composeContactMessage(parsed),
    "Topic: Product demo\nPhone: +91 11 0000 0000\n\nNeed a quote for a 10 MW site.",
  );
  assert.equal(composeContactMessage(ContactSchema.parse(valid)), valid.message);
});
