import crypto from "node:crypto";
import { one } from "./db";

export type Role = "owner" | "reception" | "trainer" | "member" | "store" | "auditor";

export interface SessionUser {
  id: number;
  username: string;
  name: string;
  role: Role;
  member_id: number | null;
}

const SECRET = process.env.SESSION_SECRET || "dev-only-secret-change-me-in-production";
export const SESSION_COOKIE = "abf_session";
export const SESSION_DAYS = 7;

const sign = (body: string) => crypto.createHmac("sha256", SECRET).update(body).digest("base64url");

export function createSessionToken(user: SessionUser): string {
  const body = Buffer.from(JSON.stringify({ uid: user.id, exp: Date.now() + SESSION_DAYS * 86400000 })).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function verifySessionToken(token: string): { uid: number } | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = sign(body);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString());
    if (!data || typeof data.uid !== "number" || typeof data.exp !== "number" || data.exp < Date.now()) return null;
    return { uid: data.uid };
  } catch {
    return null;
  }
}

function readCookie(req: Request, name: string): string {
  const raw = req.headers.get("cookie") || "";
  for (const part of raw.split(";")) {
    const i = part.indexOf("=");
    if (i === -1) continue;
    if (part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return "";
}

export function sessionCookie(token: string): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}${secure}`;
}

export function clearSessionCookie(): string {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export async function getUserFromRequest(req: Request): Promise<SessionUser | null> {
  const data = verifySessionToken(readCookie(req, SESSION_COOKIE));
  if (!data) return null;
  const row = await one<any>("SELECT id, username, name, role, member_id, active FROM users WHERE id = ?", [data.uid]);
  if (!row || !row.active) return null;
  return {
    id: Number(row.id),
    username: row.username,
    name: row.name,
    role: row.role,
    member_id: row.member_id != null ? Number(row.member_id) : null,
  };
}

export function capabilities(role: Role) {
  const owner = role === "owner";
  const reception = role === "reception";
  const trainer = role === "trainer";
  const store = role === "store";
  const auditor = role === "auditor";
  return {
    manage_members: owner || reception,
    manage_plans: owner,
    manage_payments: owner || reception,
    manage_attendance: owner || reception,
    manage_training: owner || reception || trainer,
    manage_coaching: owner || reception || trainer,
    manage_store: owner || reception || store,
    view_insights: owner || auditor,
    manage_settings: owner,
    view_audit: owner || auditor,
  };
}
