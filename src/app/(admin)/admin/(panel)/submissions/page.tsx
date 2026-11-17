import type { Metadata } from "next";
import { SubmissionsInbox } from "@/components/admin/SubmissionsInbox";

export const metadata: Metadata = { title: "Submissions · Admin" };

export default function AdminSubmissionsPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-2xl font-semibold">Submissions</h1>
      <p className="mt-2 text-sm text-text-muted">
        Contact form messages stored in MySQL.
      </p>
      <div className="mt-6">
        <SubmissionsInbox />
      </div>
    </div>
  );
}
