import Link from "next/link";

export function AnnouncementBar({
  title,
  href,
}: {
  title: string;
  href?: string | null;
}) {
  const inner = (
    <p className="text-center text-sm text-text">
      <span className="font-semibold text-accent">Update</span>
      <span className="mx-2 text-text-muted">·</span>
      {title}
    </p>
  );

  return (
    <div className="border-b border-border bg-surface px-4 py-2">
      {href ? (
        <Link href={href} className="block hover:opacity-90">
          {inner}
        </Link>
      ) : (
        inner
      )}
    </div>
  );
}
