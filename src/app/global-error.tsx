"use client";

/**
 * Last-resort error page, used when the root layout itself fails. It renders
 * its own <html> and inline styles because global CSS may not have loaded.
 */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en-IN">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#0b0f14", color: "#e8edf3" }}>
        <main style={{ maxWidth: 560, margin: "0 auto", padding: "20vh 24px" }}>
          <p style={{ color: "#ff5a6e", letterSpacing: "0.12em", textTransform: "uppercase", fontSize: 12 }}>
            Heyday Ventures
          </p>
          <h1 style={{ fontSize: 32, margin: "12px 0" }}>The site is having a problem</h1>
          <p style={{ color: "#9aa7b4", lineHeight: 1.6 }}>
            Please try again in a moment. For anything urgent, call 1800 890 8577 or email support@heydayventures.co.in.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: 24,
              padding: "10px 20px",
              borderRadius: 999,
              border: 0,
              background: "#c1122d",
              color: "#fff",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
