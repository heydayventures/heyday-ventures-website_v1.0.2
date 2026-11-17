import { draftMode } from "next/headers";
import { NextResponse } from "next/server";

function safeRedirectPath(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/";
  }
  return value;
}

export async function GET(request: Request) {
  const draft = await draftMode();
  draft.disable();

  const { searchParams, origin } = new URL(request.url);
  const redirectTo = safeRedirectPath(searchParams.get("redirect"));

  // Absolute redirect + no-store so the draft cookie clear is applied.
  const response = NextResponse.redirect(new URL(redirectTo, origin), 307);
  response.headers.set("Cache-Control", "no-store");
  return response;
}
