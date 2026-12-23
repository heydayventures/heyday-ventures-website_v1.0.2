import { createReadStream, existsSync, statSync } from "fs";
import { NextResponse } from "next/server";
import { Readable } from "stream";
import { prisma } from "@/lib/prisma";
import { resolveSafeMediaPath } from "@/lib/media";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ filename: string }> },
) {
  const { filename: raw } = await context.params;
  const filename = decodeURIComponent(raw);
  const safe = resolveSafeMediaPath(filename);
  if (!safe) {
    return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
  }

  if (!existsSync(safe.resolved)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const asset = await prisma.mediaAsset.findUnique({
    where: { storedName: safe.base },
    select: { mimeType: true },
  });

  const stat = statSync(safe.resolved);
  const nodeStream = createReadStream(safe.resolved);
  const webStream = Readable.toWeb(nodeStream) as ReadableStream;

  return new NextResponse(webStream, {
    headers: {
      "Content-Type": asset?.mimeType ?? "application/octet-stream",
      "Content-Length": String(stat.size),
      "Cache-Control": "public, max-age=31536000, immutable",
      // Uploaded files are images only: even an SVG opened directly can't run script.
      "Content-Security-Policy": "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; sandbox",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
