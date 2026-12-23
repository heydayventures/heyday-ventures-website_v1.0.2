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
  robots: { index: false, follow: false },
};

/** What the console manages, shown on the brand panel (matches the (panel) routes). */
const AREAS = ["Products", "Pages", "Media", "Announcements", "Quotes", "Submissions"] as const;

/** Only same-site paths are honoured as a post-login destination. */
function safeCallback(value: string | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/admin";
  return value;
}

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
  const callbackUrl = safeCallback(params.callbackUrl);
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY?.trim() || "";
  const year = new Date().getFullYear();

  return (
    <div className="admin-login">
      <RecaptchaScript siteKey={siteKey || undefined} />

      {/* Brand panel: a quiet picture of the business (a live signal trace), hidden on phones. */}
      <aside className="admin-login__panel" aria-hidden>
        <div className="admin-login__panel-grid" />
        <svg className="admin-login__trace" viewBox="0 0 600 220" preserveAspectRatio="none">
          <path
            className="admin-login__trace-base"
            d="M0 170 C 60 170 80 120 130 120 S 200 60 250 60 S 320 140 370 120 S 450 30 510 40 S 570 90 600 80"
          />
          <path
            className="admin-login__trace-live"
            d="M0 170 C 60 170 80 120 130 120 S 200 60 250 60 S 320 140 370 120 S 450 30 510 40 S 570 90 600 80"
          />
        </svg>

        <div className="admin-login__panel-inner">
          <Image
            src="/brand/heyday-logo-dark.png"
            alt=""
            width={260}
            height={44}
            className="admin-login__panel-logo"
            priority
          />
          <div className="admin-login__panel-copy">
            <p className="admin-login__panel-kicker">Website console</p>
            <p className="admin-login__panel-title">Everything visitors see, managed in one place.</p>
            <ul className="admin-login__areas">
              {AREAS.map((area) => (
                <li key={area}>{area}</li>
              ))}
            </ul>
          </div>
          <p className="admin-login__panel-foot">© {year} Heyday Ventures</p>
        </div>
      </aside>

      <main className="admin-login__main">
        <div className="admin-login__toolbar">
          <Link href="/" className="admin-login__back">
            <span aria-hidden>←</span> Back to site
          </Link>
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

          <h1 className="admin-login__title">Welcome back</h1>
          <p className="admin-login__lead">Sign in to manage the Heyday Ventures website.</p>

          <AdminLoginForm
            callbackUrl={callbackUrl}
            siteKey={siteKey || undefined}
            initialError={params.error ? "Sign-in failed. Check your email and password and try again." : null}
          />
        </div>
      </main>
    </div>
  );
}
