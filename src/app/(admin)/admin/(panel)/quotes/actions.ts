"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function setQuoteReview(formData: FormData) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const id = String(formData.get("id") ?? "").trim();
  if (!id || id.length > 191) redirect("/admin/quotes?error=Missing%20quote");

  const isReadRaw = formData.get("isRead");
  const statusRaw = formData.get("status");
  const data: { isRead?: boolean; status?: "NEW" | "REVIEWED" } = {};
  if (isReadRaw === "0" || isReadRaw === "1") data.isRead = isReadRaw === "1";
  if (statusRaw === "NEW" || statusRaw === "REVIEWED") {
    data.status = statusRaw;
    if (statusRaw === "REVIEWED") data.isRead = true;
  }
  if (data.isRead === undefined && data.status === undefined) redirect("/admin/quotes");

  try {
    await prisma.bomQuoteRequest.update({ where: { id }, data });
  } catch {
    redirect("/admin/quotes?error=That%20quote%20could%20not%20be%20updated");
  }

  revalidatePath("/admin/quotes");
  revalidatePath("/admin");
  redirect("/admin/quotes");
}
