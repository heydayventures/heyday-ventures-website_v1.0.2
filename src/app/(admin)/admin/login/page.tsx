import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { RecaptchaScript } from "@/components/admin/RecaptchaScript";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import "./login.css";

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
    <div className="admin-login">
      <RecaptchaScript siteKey={siteKey || undefined} />

      <div className="admin-login__atmosphere" aria-hidden>
        <span className="admin-login__bloom admin-login__bloom--tr" />
        <span className="admin-login__bloom admin-login__bloom--bl" />
        <span className="admin-login__grid" />
      </div>

      <div className="admin-login__toolbar">
        <ThemeToggle />
      </div>

      <div className="admin-login__card">
        <div className="admin-login__brand">
          <Image
            src="/brand/heyday-logo.png"
            alt="Heyday Ventures"
            width={260}
            height={44}
            className="admin-login__logo admin-login__logo--light"
            priority
          />
          <Image
            src="/brand/heyday-logo-dark.png"
            alt=""
            width={260}
            height={44}
            className="admin-login__logo admin-login__logo--dark"
            aria-hidden
            priority
          />
        </div>

        <p className="admin-login__kicker">CMS console</p>
        <h1 className="admin-login__title">Sign in to admin</h1>
        <p className="admin-login__lead">
          Use your company email and password. Access is limited to{" "}
          <span className="admin-login__domains">@heydayventures.com</span> and{" "}
          <span className="admin-login__domains">@heydayventures.co.in</span>.
        </p>

        {params.error ? (
          <p className="admin-login__banner" role="alert">
            Sign-in failed. Check your credentials and try again.
          </p>
        ) : null}

        <AdminLoginForm
          callbackUrl={callbackUrl}
          siteKey={siteKey || undefined}
        />

        <Link href="/" className="admin-login__back">
          ← Back to site
        </Link>
      </div>
    </div>
  );
}
