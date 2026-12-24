import { NextResponse } from "next/server";
import { formTokensConfigured, issueFormToken } from "@/lib/form-guard";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/** A signed, timestamped token the public forms send back with each submission (lib/form-guard.ts). */
export async function GET(request: Request) {
  const limited = rateLimit(`form-token:${clientIp(request)}`, 60, 60_000);
  if (!limited.ok) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }
  if (!formTokensConfigured()) {
    console.error("[form-token] AUTH_SECRET is not set on the server; public forms cannot be sent.");
    return NextResponse.json(
      { error: "Forms are not configured." },
      { status: 503, headers: { "Cache-Control": "no-store, max-age=0" } },
    );
  }
  return NextResponse.json(
    { token: issueFormToken() },
    { headers: { "Cache-Control": "no-store, max-age=0" } },
  );
}
