import nodemailer from "nodemailer";

// Shared transactional-email helper (2026-09-17, for the trial-reminder
// cron) — deliberately separate from auth.ts's own sendVerificationRequest
// (that one is shaped around NextAuth's EmailProvider callback and its own
// confirm-page fix for the magic-link-burned-by-scanners bug; this one is
// for anything else MarginSnap emails a user directly). Same SMTP env vars,
// one shared transport instance rather than creating a new one per send.
const transport = nodemailer.createTransport({
  host: process.env.EMAIL_SERVER_HOST,
  port: Number(process.env.EMAIL_SERVER_PORT ?? 587),
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
});

// options.replyTo (2026-10-28): used by the feedback notification so that
// hitting Reply in the inbox answers the user, not hello@ itself.
export async function sendEmail(
  to: string,
  subject: string,
  html: string,
  text: string,
  options?: { replyTo?: string }
): Promise<void> {
  await transport.sendMail({
    to,
    from: process.env.EMAIL_FROM ?? "MarginSnap <hello@marginsnap.app>",
    subject,
    html,
    text,
    ...(options?.replyTo ? { replyTo: options.replyTo } : {}),
  });
}

// Admin alert (2026-11-29, Bogdan's request): a short email to the owner when
// someone signs up, joins the waiting list or starts paying. Best-effort on
// purpose: it never throws, so a mail problem cannot break sign-up or the
// Stripe webhook. Goes to the same inbox as the feedback notifications.
export async function notifyAdmin(subject: string, line: string): Promise<void> {
  try {
    const to = process.env.FEEDBACK_NOTIFY_EMAIL ?? "hello@marginsnap.app";
    const safe = line.replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[c] as string);
    await sendEmail(to, `[MarginSnap] ${subject}`, `<p style="font-family:Arial,sans-serif">${safe}</p>`, line);
  } catch (err) {
    console.error("notifyAdmin failed", err);
  }
}
