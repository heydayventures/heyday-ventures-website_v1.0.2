import { promises as fs } from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  ALLOWED_MIME,
  MAX_UPLOAD_BYTES,
  ensureMediaRoot,
  makeStoredName,
  publicUploadUrl,
  resolveSafeMediaPath,
} from "@/lib/media";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

/** Check the file's first bytes, not just the type the browser claims; SVGs may not carry scripts. */
function contentMatchesType(buffer: Buffer, mime: string) {
  const hex = buffer.subarray(0, 12).toString("hex");
  switch (mime) {
    case "image/jpeg":
      return hex.startsWith("ffd8ff");
    case "image/png":
      return hex.startsWith("89504e470d0a1a0a");
    case "image/gif":
      return hex.startsWith("474946383761") || hex.startsWith("474946383961");
    case "image/webp":
      return hex.startsWith("52494646") && buffer.subarray(8, 12).toString("ascii") === "WEBP";
    case "image/svg+xml": {
      const text = buffer.toString("utf8").toLowerCase();
      return text.includes("<svg") && !/<script|javascript:|\son[a-z]+\s*=|<foreignobject/.test(text);
    }
    default:
      return false;
  }
}

export async function GET() {
  const gate = await requireAdmin();
  if (!gate.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: gate.status });
  }

  const items = await prisma.mediaAsset.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      filename: true,
      storedName: true,
      url: true,
      mimeType: true,
      sizeBytes: true,
      alt: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const gate = await requireAdmin();
  if (!gate.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: gate.status });
  }

  const form = await request.formData();
  const file = form.get("file");
  const alt = String(form.get("alt") ?? "").slice(0, 512);

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "file is required" }, { status: 400 });
  }

  if (!ALLOWED_MIME.has(file.type)) {
    return NextResponse.json(
      { error: "Unsupported file type. Use JPEG, PNG, WebP, GIF, or SVG." },
      { status: 400 },
    );
  }

  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: `File must be between 1 byte and ${MAX_UPLOAD_BYTES} bytes.` },
      { status: 400 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!contentMatchesType(buffer, file.type)) {
    return NextResponse.json({ error: "The file content does not match its image type." }, { status: 400 });
  }
  const root = await ensureMediaRoot();
  const storedName = makeStoredName(file.type);
  const absolutePath = path.join(root, storedName);
  await fs.writeFile(absolutePath, buffer);

  const asset = await prisma.mediaAsset.create({
    data: {
      filename: file.name.slice(0, 255),
      storedName,
      filepath: absolutePath,
      url: publicUploadUrl(storedName),
      mimeType: file.type,
      sizeBytes: file.size,
      alt: alt || null,
      uploadedBy: gate.session?.user?.email ?? null,
    },
  });

  return NextResponse.json({ item: asset }, { status: 201 });
}

export async function DELETE(request: Request) {
  const gate = await requireAdmin();
  if (!gate.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: gate.status });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const safe = resolveSafeMediaPath(asset.storedName);
  if (safe) {
    try {
      await fs.unlink(safe.resolved);
    } catch {
      // Missing file is fine — still remove DB row
    }
  }

  await prisma.mediaAsset.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
