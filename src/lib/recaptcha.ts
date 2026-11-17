export async function verifyRecaptchaToken(
  token: string | undefined,
  expectedAction = "admin_login",
): Promise<{ ok: true; score: number } | { ok: false; reason: string }> {
  const secret = process.env.RECAPTCHA_SECRET_KEY?.trim();

  // Allow local bootstrapping without reCAPTCHA keys (dev only).
  if (!secret) {
    if (process.env.NODE_ENV !== "production") {
      return { ok: true, score: 1 };
    }
    return { ok: false, reason: "reCAPTCHA is not configured" };
  }

  if (!token) {
    return { ok: false, reason: "Missing reCAPTCHA token" };
  }

  const body = new URLSearchParams({
    secret,
    response: token,
  });

  const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  if (!res.ok) {
    return { ok: false, reason: "reCAPTCHA verification request failed" };
  }

  const data = (await res.json()) as {
    success?: boolean;
    score?: number;
    action?: string;
    "error-codes"?: string[];
  };

  if (!data.success) {
    return {
      ok: false,
      reason: data["error-codes"]?.join(", ") || "reCAPTCHA failed",
    };
  }

  if (data.action && data.action !== expectedAction) {
    return { ok: false, reason: "Invalid reCAPTCHA action" };
  }

  const score = data.score ?? 0;
  const minScore = Number(process.env.RECAPTCHA_MIN_SCORE ?? "0.5");
  if (score < minScore) {
    return { ok: false, reason: "reCAPTCHA score too low" };
  }

  return { ok: true, score };
}
