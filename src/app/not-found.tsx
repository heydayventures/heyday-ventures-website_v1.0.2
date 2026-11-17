import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60dvh] max-w-lg flex-col items-start justify-center px-4">
      <p className="text-sm font-medium uppercase tracking-[0.18em] text-accent">
        404
      </p>
      <h1 className="mt-3 font-display text-3xl font-semibold text-text">
        Page not found
      </h1>
      <p className="mt-3 text-text-muted">
        The page you requested does not exist or has moved.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-md bg-accent px-5 py-2.5 text-sm font-semibold text-bg"
      >
        Back home
      </Link>
    </div>
  );
}
