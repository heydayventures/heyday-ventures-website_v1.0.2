import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/admin/login");
  }

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <AdminSidebar email={session.user.email} />
      <div className="flex-1 px-4 py-6 sm:px-6">{children}</div>
    </div>
  );
}
