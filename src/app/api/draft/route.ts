import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { publicPathForSlug } from "@/lib/admin-pages";

export async function GET(request: Request) {
  const gate = await requireAdmin();
  if (!gate.ok) {
    return new Response("Unauthorized", { status: gate.status });
  }

  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug") ?? "home";
  const path = publicPathForSlug(slug);

  const draft = await draftMode();
  draft.enable();

  redirect(path);
}
