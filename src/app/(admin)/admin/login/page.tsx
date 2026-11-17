import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { RecaptchaScript } from "@/components/admin/RecaptchaScript";

export const metadata: Metadata = {
  title: "Admin login",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const session = await auth();
  if (session?.user) {
    redirect("/admin");
  }

  const params = await searchParams;
  const callbackUrl = params.callbackUrl || "/admin";
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY?.trim() || "";

  return (
    <div className="mx-auto flex min-h-[70dvh] max-w-md flex-col justify-center px-4 py-16">
      <RecaptchaScript siteKey={siteKey || undefined} />

      <p className="text-sm font-medium uppercase tracking-[0.18em] text-accent">
        Heyday Ventures
      </p>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight">
        Admin sign in
      </h1>
      <p className="mt-3 text-sm text-text-muted">
        Use your company email and password. Access is limited to{" "}
        <span className="text-text">@heydayventures.com</span> and{" "}
        <span className="text-text">@heydayventures.co.in</span>.
      </p>

      {params.error ? (
        <p className="mt-4 rounded-md border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          Sign-in failed. Check your credentials and try again.
        </p>
      ) : null}

      <AdminLoginForm callbackUrl={callbackUrl} siteKey={siteKey || undefined} />

      <Link href="/" className="mt-8 text-sm text-text-muted hover:text-accent">
        ← Back to site
      </Link>
    </div>
  );
}
