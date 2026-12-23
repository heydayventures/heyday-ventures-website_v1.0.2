import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { SITE_EVENTS, eventDateLabel, isUpcoming, splitEvents } from "@/lib/events";

test("event ids are unique and dates are ordered", () => {
  assert.equal(new Set(SITE_EVENTS.map((e) => e.id)).size, SITE_EVENTS.length);
  for (const e of SITE_EVENTS) {
    assert.match(e.start, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(e.start <= e.end, `${e.id} ends before it starts`);
    assert.ok(e.photos.length > 0, `${e.id} has no photo`);
  }
});

test("every event photo exists in public/", () => {
  for (const e of SITE_EVENTS) {
    for (const photo of e.photos) assert.ok(existsSync(`public${photo.src}`), photo.src);
  }
});

test("date labels", () => {
  assert.equal(eventDateLabel({ start: "2027-01-12", end: "2027-01-14" }), "12–14 Jan 2027");
  assert.equal(eventDateLabel({ start: "2026-09-30", end: "2026-10-02" }), "30 Sep – 2 Oct 2026");
  assert.equal(eventDateLabel({ start: "2026-12-30", end: "2027-01-01" }), "30 Dec 2026 – 1 Jan 2027");
});

test("an event stays upcoming through its last day", () => {
  const rei = SITE_EVENTS.find((e) => e.id === "rei-2026")!;
  assert.equal(isUpcoming(rei, new Date("2026-10-24T18:00:00")), true);
  assert.equal(isUpcoming(rei, new Date("2026-10-25T09:00:00")), false);
});

test("split: upcoming soonest first, past newest first", () => {
  const { upcoming, past } = splitEvents(new Date("2026-12-23T12:00:00"));
  assert.deepEqual(upcoming.map((e) => e.id), ["wfes-2027", "ssl-thailand-2027"]);
  assert.deepEqual(past.map((e) => e.id), ["rei-2026", "ssl-london-2026", "wfes-2026"]);
});
