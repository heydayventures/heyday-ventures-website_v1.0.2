import { SITE_EVENTS, eventDateLabel } from "@/lib/events";
import { getSiteUrl } from "@/lib/site";

/** "Add to calendar" for an exhibition: one all-day iCalendar event. */

export const dynamicParams = false;

export function generateStaticParams() {
  return SITE_EVENTS.map((event) => ({ id: event.id }));
}

const compact = (iso: string) => iso.replaceAll("-", "");

/** iCalendar DTEND for all-day events is the day after the last day. */
function dayAfter(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

/** RFC 5545 text escaping. */
const esc = (text: string) => text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

/** RFC 5545 lines are folded at 75 octets. */
function fold(line: string) {
  const out: string[] = [];
  let rest = line;
  while (rest.length > 74) {
    out.push(rest.slice(0, 74));
    rest = ` ${rest.slice(74)}`;
  }
  out.push(rest);
  return out.join("\r\n");
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = SITE_EVENTS.find((item) => item.id === id);
  if (!event) return new Response("Not found", { status: 404 });

  const url = `${getSiteUrl()}/exhibitions#${event.id}`;
  const where = [event.stand ? `Stand ${event.stand}` : null, event.pavilion, event.venue, event.city, event.country]
    .filter(Boolean)
    .join(", ");
  const description = [
    `Meet Heyday Ventures at ${event.title} (${eventDateLabel(event)}).`,
    event.stand ? `Stand ${event.stand}.` : "Stand number to be announced.",
    url,
  ].join("\n");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Heyday Ventures//Exhibitions//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${event.id}@heyday-ventures.com`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compact(event.start)}`,
    `DTEND;VALUE=DATE:${compact(dayAfter(event.end))}`,
    `SUMMARY:${esc(`Heyday Ventures at ${event.title}`)}`,
    `LOCATION:${esc(where)}`,
    `DESCRIPTION:${esc(description)}`,
    `URL:${url}`,
    "TRANSP:TRANSPARENT",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return new Response(`${lines.map(fold).join("\r\n")}\r\n`, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="heyday-${event.id}.ics"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
