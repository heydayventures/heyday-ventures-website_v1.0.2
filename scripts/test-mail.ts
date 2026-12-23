/**
 * Send a test email with the SMTP settings in .env, to check that contact,
 * careers and quote notifications will arrive.
 *
 * Usage: npm run mail:test            (sends to MAIL_TO)
 *        npm run mail:test -- me@x.com (sends to that address instead)
 */
import nodemailer from "nodemailer";

try {
  process.loadEnvFile(".env");
} catch {
  // Variables may come from the environment instead (cPanel "Environment variables").
}

async function main() {
  const host = process.env.SMTP_HOST;
  const to = process.argv[2] || process.env.MAIL_TO;
  if (!host || !to) {
    console.error("Set SMTP_HOST and MAIL_TO in .env first (see .env.example).");
    process.exitCode = 1;
    return;
  }
  const port = Number(process.env.SMTP_PORT || 465);
  const transport = nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS ?? "" } : undefined,
    connectionTimeout: 10_000,
  });

  console.log(`Connecting to ${host}:${port} as ${process.env.SMTP_USER ?? "(no login)"}…`);
  await transport.verify();
  console.log("SMTP login OK. Sending…");
  const info = await transport.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER || "no-reply@localhost",
    to,
    subject: "Heyday Ventures website: test email",
    text: `This is a test from the website's mail settings, sent ${new Date().toISOString()}.\nIf you can read this, contact, careers and quote notifications will arrive here.`,
  });
  console.log(`Sent to ${to} (message id ${info.messageId}). Check the inbox and the spam folder.`);
}

main().catch((error) => {
  console.error("Mail test failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
