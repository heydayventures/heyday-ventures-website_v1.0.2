"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function parseSpecs(raw: string) {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) {
    return { ok: false as const, error: "Add at least one spec, written as Label: value." };
  }
  if (lines.length > 40) return { ok: false as const, error: "Use 40 specs or fewer." };

  const specs: Record<string, string> = {};
  for (const line of lines) {
    const splitAt = line.indexOf(":");
    if (splitAt <= 0) {
      return { ok: false as const, error: `Each spec needs a label and a value: "${line}".` };
    }
    const key = line.slice(0, splitAt).trim();
    const value = line.slice(splitAt + 1).trim();
    if (!key || !value) {
      return { ok: false as const, error: `Each spec needs a label and a value: "${line}".` };
    }
    if (key.length > 80 || value.length > 500) {
      return { ok: false as const, error: "A spec label or value is too long." };
    }
    if (key in specs) return { ok: false as const, error: `Duplicate spec label: ${key}.` };
    specs[key] = value;
  }
  return { ok: true as const, value: specs };
}

function parseBadges(raw: string) {
  const badges = [...new Set(raw.split(",").map((item) => item.trim()).filter(Boolean))];
  if (badges.length > 16) return { ok: false as const, error: "Use 16 protocol badges or fewer." };
  if (badges.some((badge) => badge.length > 64)) {
    return { ok: false as const, error: "A protocol badge is too long." };
  }
  return { ok: true as const, value: badges };
}

function parseDatasheet(raw: string) {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true as const, value: null };
  if (trimmed.length > 2048) return { ok: false as const, error: "The datasheet URL is too long." };
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return { ok: true as const, value: trimmed };
  }
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return { ok: false as const, error: "Use an http(s) URL or a site path." };
    }
    return { ok: true as const, value: trimmed };
  } catch {
    return { ok: false as const, error: "Use an http(s) URL or a site path." };
  }
}

function back(slug: string, error: string): never {
  redirect(`/admin/products?slug=${encodeURIComponent(slug)}&error=${encodeURIComponent(error)}`);
}

export async function updateProductSpecs(formData: FormData) {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const slug = String(formData.get("slug") ?? "").trim();
  if (!slug || slug.length > 191) back(slug, "Choose a catalog SKU.");

  const specs = parseSpecs(String(formData.get("specs") ?? ""));
  if (!specs.ok) back(slug, specs.error);
  const badges = parseBadges(String(formData.get("protocolBadges") ?? ""));
  if (!badges.ok) back(slug, badges.error);
  const datasheet = parseDatasheet(String(formData.get("datasheetUrl") ?? ""));
  if (!datasheet.ok) back(slug, datasheet.error);

  try {
    await prisma.product.update({
      where: { slug },
      data: {
        specs: specs.value as Prisma.InputJsonValue,
        protocolBadges: badges.value as Prisma.InputJsonValue,
        datasheetUrl: datasheet.value,
      },
    });
  } catch {
    back(slug, "That SKU could not be saved. Check that the catalog migration has been applied.");
  }

  revalidatePath("/downloads");
  revalidatePath("/products", "layout");
  redirect(`/admin/products?slug=${encodeURIComponent(slug)}&saved=1`);
}
