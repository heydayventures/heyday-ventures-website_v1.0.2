import type { Metadata } from "next";
import { AnnouncementsManager } from "@/components/admin/AnnouncementsManager";

export const metadata: Metadata = { title: "Announcements · Admin" };

export default function AdminAnnouncementsPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-2xl font-semibold">Announcements</h1>
      <p className="mt-2 text-sm text-text-muted">
        Active announcements appear in the public site bar.
      </p>
      <div className="mt-6">
        <AnnouncementsManager />
      </div>
    </div>
  );
}
