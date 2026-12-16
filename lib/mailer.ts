import nodemailer from "nodemailer";
import { all, run } from "./db";

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from_name: string;
  from_email: string;
  enabled: boolean;
}

export interface PublicSmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  from_name: string;
  from_email: string;
  enabled: boolean;
  has_pass: boolean;
  ready: boolean;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const isEmail = (s: unknown): s is string => typeof s === "string" && EMAIL_RE.test(s.trim());

async function readSettings(): Promise<Record<string, string>> {
  const rows = await all<{ key: string; value: string }>("SELECT key, value FROM settings WHERE key LIKE 'smtp_%'");
  const map: Record<string, string> = {};
  for (const r of rows) map[r.key] = r.value;
  return map;
}

export async function getSmtpSettings(): Promise<SmtpConfig> {
  const m = await readSettings();
  return {
    host: m.smtp_host || "",
    port: Number(m.smtp_port) || 587,
    secure: m.smtp_secure === "1",
    user: m.smtp_user || "",
    pass: m.smtp_pass || "",
    from_name: m.smtp_from_name || "",
    from_email: m.smtp_from_email || "",
    enabled: m.smtp_enabled === "1",
  };
}

export function toPublicSmtp(cfg: SmtpConfig): PublicSmtpConfig {
  return {
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    user: cfg.user,
    from_name: cfg.from_name,
    from_email: cfg.from_email,
    enabled: cfg.enabled,
    has_pass: !!cfg.pass,
    ready: !!(cfg.enabled && cfg.host && cfg.from_email),
  };
}

export async function saveSmtpSettings(next: SmtpConfig): Promise<PublicSmtpConfig> {
  const entries: [string, string][] = [
    ["smtp_host", next.host],
    ["smtp_port", String(next.port)],
    ["smtp_secure", next.secure ? "1" : "0"],
    ["smtp_user", next.user],
    ["smtp_pass", next.pass],
    ["smtp_from_name", next.from_name],
    ["smtp_from_email", next.from_email],
    ["smtp_enabled", next.enabled ? "1" : "0"],
  ];
  for (const [k, v] of entries) {
    await run("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", [k, v]);
  }
  return toPublicSmtp(next);
}

async function logEmail(to: string, subject: string, status: string, error = "") {
  try {
    await run("INSERT INTO email_log (to_addr, subject, status, error) VALUES (?, ?, ?, ?)", [
      to.slice(0, 200),
      subject.slice(0, 200),
      status,
      error.slice(0, 500),
    ]);
  } catch {
    /* logging must not break sending */
  }
}

export async function sendMail(input: { to: string; subject: string; text?: string; html?: string; attachments?: { filename: string; content: Buffer; contentType?: string }[] }): Promise<{ ok: boolean; error?: string }> {
  const to = String(input.to || "").trim();
  const subject = String(input.subject || "").trim();
  const text = String(input.text || "").trim();
  const html = String(input.html || "").trim();
  const attachments = Array.isArray(input.attachments) ? input.attachments : [];
  if (!isEmail(to)) return { ok: false, error: "Enter a valid email address." };
  if (!subject) return { ok: false, error: "Subject is required." };
  if (!text) return { ok: false, error: "Message is required." };

  const cfg = await getSmtpSettings();
  if (!cfg.enabled || !cfg.host || !cfg.from_email) {
    await logEmail(to, subject, "failed", "SMTP is not set up");
    return { ok: false, error: "Email is not set up. Add SMTP details in Settings first." };
  }
  if (cfg.user && !cfg.pass) {
    await logEmail(to, subject, "failed", "SMTP password is missing");
    return { ok: false, error: "SMTP password is missing. Add it in Settings." };
  }

  const transport = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: cfg.user ? { user: cfg.user, pass: cfg.pass } : undefined,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
  try {
    await transport.sendMail({
      from: cfg.from_name ? `"${cfg.from_name.replace(/"/g, "")}" <${cfg.from_email}>` : cfg.from_email,
      to,
      subject,
      text: text || (html ? html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : ""),
      html: html || undefined,
      attachments: attachments.map((a) => ({ filename: a.filename, content: a.content, contentType: a.contentType })),
    });
    await logEmail(to, subject, "sent");
    return { ok: true };
  } catch (e: any) {
    const msg = String(e?.message || "Could not send the email.");
    await logEmail(to, subject, "failed", msg);
    return { ok: false, error: `Email failed: ${msg}` };
  }
}
