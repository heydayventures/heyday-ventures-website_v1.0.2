import type { Metadata } from "next";
import { MediaLibrary } from "@/components/admin/MediaLibrary";

export const metadata: Metadata = { title: "Media · Admin" };

export default function AdminMediaPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-display text-2xl font-semibold">Media</h1>
      <p className="mt-2 text-sm text-text-muted">
        Upload images to the persistent media directory (never under{" "}
        <code className="text-accent">public/</code>).
      </p>
      <div className="mt-6">
        <MediaLibrary />
      </div>
    </div>
  );
}
