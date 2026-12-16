import type { NextRequest } from "next/server";
import QRCode from "qrcode";
import { addDays, addMonths, all, daysBetween, initDb, one, run, todayStr } from "./db";
import { hashPassword, randomToken, verifyPassword } from "./crypto";
import {
  capabilities,
  clearSessionCookie,
  createSessionToken,
  getUserFromRequest,
  sessionCookie,
  type Role,
  type SessionUser,
} from "./auth";
import { buildDiet, buildWorkout, goalLabel, normalizeGoal } from "./templates";
import { getSmtpSettings, isEmail, saveSmtpSettings, sendMail, toPublicSmtp } from "./mailer";
import { buildReceiptPdf } from "./receipt";

/* ------------------------------ helpers ------------------------------ */

const json = (data: unknown, status = 200, headers: Record<string, string> = {}) => Response.json(data, { status, headers });
const err = (error: string, status = 400) => json({ error }, status);
const forbidden = () => err("You do not have access to this action.", 403);
const notFound = () => err("Not found.", 404);

async function body(req: Request): Promise<any> {
  try {
    const d = await req.json();
    return d && typeof d === "object" ? d : {};
  } catch {
    return {};
  }
}

const METHODS = ["Cash", "UPI", "Card", "Bank"];
const ROLES: Role[] = ["owner", "reception", "trainer", "member", "store", "auditor"];
const LEAD_STATUSES = ["new", "contacted", "trial", "joined", "lost"];
const pickMethod = (m: unknown) => (METHODS.includes(String(m)) ? String(m) : "Cash");
const fmtInr = (n: number) => "₹" + Math.round(Number(n) || 0).toLocaleString("en-IN");
const numOrNull = (v: unknown) => (v === "" || v === null || v === undefined ? null : Number(v));
const csvCell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

function csvResponse(filename: string, cols: string[], rows: unknown[][]): Response {
  const csv = [cols.map(csvCell).join(","), ...rows.map((r) => r.map(csvCell).join(","))].join("\n");
  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}

const isDate = (s: unknown): s is string =>
  typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(`${s}T00:00:00`).getTime());

const nowTime = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

const publicUser = (u: SessionUser) => ({ id: u.id, username: u.username, name: u.name, role: u.role, member_id: u.member_id });

async function audit(user: SessionUser, action: string, detail: string) {
  await run("INSERT INTO audit_log (user_name, role, action, detail) VALUES (?, ?, ?, ?)", [
    user.name,
    user.role,
    action,
    String(detail).slice(0, 500),
  ]);
}

async function getGymInfo() {
  const rows = await all<{ key: string; value: string }>("SELECT key, value FROM settings");
  const map: Record<string, string> = {};
  for (const r of rows) map[r.key] = r.value;
  return {
    gym_name: map.gym_name || "All Body Fitness",
    tagline: map.tagline || "",
    address: map.address || "",
    phone: map.phone || "",
    email: map.email || "",
    upi_id: map.upi_id || "",
  };
}

async function activeAnnouncements() {
  return all<any>("SELECT * FROM announcements WHERE active = 1 ORDER BY id DESC LIMIT 5");
}

async function nextInvoice() {
  const row = await one<{ n: number }>("SELECT COALESCE(MAX(id), 0) + 1 AS n FROM payments");
  return `INV-${String(row?.n ?? 1).padStart(4, "0")}`;
}

async function memberRows(whereSql = "", args: unknown[] = []) {
  const t = todayStr();
  const rows = await all<any>(
    `SELECT m.*, p.name AS plan_name, p.price AS plan_price, p.duration_months AS plan_months,
       fg.name AS family_group_name, COALESCE(l.points, 0) AS loyalty_points,
       (SELECT w.high_risk FROM waivers w WHERE w.member_id = m.id ORDER BY w.id DESC LIMIT 1) AS waiver_high_risk,
       (SELECT w.risk_flags FROM waivers w WHERE w.member_id = m.id ORDER BY w.id DESC LIMIT 1) AS waiver_risk_flags,
       (SELECT MAX(a.date) FROM attendance a WHERE a.member_id = m.id) AS last_checkin,
       CASE
         WHEN m.status = 'frozen' AND COALESCE(m.frozen_until, '') <> '' AND m.frozen_until < ?
           THEN (CASE WHEN m.expiry_date < ? THEN 'expired' ELSE 'active' END)
         WHEN m.status = 'active' AND m.expiry_date < ? THEN 'expired'
         ELSE m.status
       END AS eff_status
     FROM members m LEFT JOIN plans p ON p.id = m.plan_id
     LEFT JOIN family_groups fg ON fg.id = m.family_group_id
     LEFT JOIN loyalty l ON l.member_id = m.id
     ${whereSql} ORDER BY m.id DESC`,
    [t, t, t, ...args],
  );
  return rows.map((r) => {
    let score = 100;
    const lc = String(r.last_checkin || "").trim();
    if (lc) {
      const daysSince = daysBetween(lc, t);
      if (daysSince > 14) score -= 30;
      else if (daysSince > 7) score -= 15;
    } else {
      score -= 20;
    }
    if (r.eff_status === "expired") score -= 40;
    else if (r.eff_status === "frozen") score -= 10;
    if (r.expiry_date && r.expiry_date <= addDays(t, 7) && r.eff_status === "active") score -= 20;
    if (Number(r.balance || 0) > 0) score -= 15;
    if (r.status === "inactive") score -= 20;
    score = Math.max(0, Math.min(100, score));
    return { ...r, days_left: daysBetween(t, r.expiry_date), retention_score: score };
  });
}

/* Days until the next birthday (0 = today). Returns null when no valid date of birth is saved. */
function birthdayInDays(dob: unknown, today: string): number | null {
  const s = String(dob || "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const [, bm, bd] = s.split("-").map(Number);
  if (!(bm >= 1 && bm <= 12 && bd >= 1 && bd <= 31)) return null;
  const [ty] = today.split("-").map(Number);
  const pad2 = (n: number) => String(n).padStart(2, "0");
  let next = `${ty}-${pad2(bm)}-${pad2(bd)}`;
  if (next < today) next = `${ty + 1}-${pad2(bm)}-${pad2(bd)}`;
  return daysBetween(today, next);
}

const getMember = async (id: number) => (await memberRows("WHERE m.id = ?", [id]))[0];

async function applyCoupon(rawCode: unknown, price: number): Promise<{ discount: number; coupon: any | null; error?: string }> {
  const code = String(rawCode || "").trim().toUpperCase();
  if (!code) return { discount: 0, coupon: null };
  const c = await one<any>("SELECT * FROM coupons WHERE upper(code) = ?", [code]);
  if (!c || !c.active) return { discount: 0, coupon: null, error: "Discount code is not valid." };
  if (c.expires_on && c.expires_on < todayStr()) return { discount: 0, coupon: null, error: "Discount code has expired." };
  const raw = c.type === "percent" ? (price * Number(c.value)) / 100 : Number(c.value);
  const discount = Math.max(0, Math.min(price, Math.round(raw)));
  return { discount, coupon: c };
}

/* ------------------------------- login ------------------------------- */

const loginAttempts = new Map<string, { count: number; until: number }>();
const otpRequests = new Map<string, { count: number; until: number }>();
const OTP_TTL_MIN = 10;
const OTP_MAX_TRIES = 5;
const OTP_REQ_LIMIT = 5;
const OTP_REQ_WINDOW = 15 * 60000;

/* ------------------------------ dashboard ---------------------------- */

async function dashboardGym() {
  const t = todayStr();
  const monthKey = t.slice(0, 7);
  const monthStart = `${monthKey}-01`;
  const allMembers = await memberRows();
  const active = allMembers.filter((m) => m.eff_status === "active");
  const expired = allMembers.filter((m) => m.eff_status === "expired");
  const newThisMonth = allMembers.filter((m) => m.start_date >= monthStart);
  const expiringSoon = active
    .filter((m) => m.expiry_date <= addDays(t, 7))
    .sort((a, b) => a.expiry_date.localeCompare(b.expiry_date));

  const sum = async (sql: string, args: unknown[]) => Number((await one<{ total: number }>(sql, args))?.total ?? 0);
  const revenueThisMonth = await sum("SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE substr(date, 1, 7) = ?", [monthKey]);
  const revenueToday = await sum("SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE date = ?", [t]);
  const checkinsToday = Number((await one<{ n: number }>("SELECT COUNT(*) AS n FROM attendance WHERE date = ?", [t]))?.n ?? 0);
  const insideNow = Number(
    (await one<{ n: number }>("SELECT COUNT(*) AS n FROM attendance WHERE date = ? AND check_out IS NULL", [t]))?.n ?? 0,
  );
  const lowStock = Number((await one<{ n: number }>("SELECT COUNT(*) AS n FROM products WHERE active = 1 AND stock <= 5"))?.n ?? 0);
  const duesRow = await one<{ total: number; n: number }>(
    "SELECT COALESCE(SUM(balance), 0) AS total, COUNT(*) AS n FROM members WHERE balance > 0",
  );
  const visitorsToday = Number(
    (await one<{ n: number }>("SELECT COUNT(*) AS n FROM visitors WHERE visit_date = ?", [t]))?.n ?? 0,
  );

  const now = new Date();
  const monthly: { key: string; label: string; total: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    monthly.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: d.toLocaleString("en-US", { month: "short" }),
      total: 0,
    });
  }
  const grouped = await all<{ ym: string; total: number }>("SELECT substr(date, 1, 7) AS ym, SUM(amount) AS total FROM payments GROUP BY ym");
  for (const g of grouped) {
    const hit = monthly.find((m) => m.key === g.ym);
    if (hit) hit.total = Number(g.total);
  }

  const atRisk = allMembers
    .filter((m) => Number(m.retention_score) < 50)
    .sort((a, b) => Number(a.retention_score) - Number(b.retention_score))
    .slice(0, 8)
    .map((m) => ({
      id: m.id,
      name: m.name,
      phone: m.phone,
      plan_name: m.plan_name || "",
      score: Number(m.retention_score),
    }));

  const last3 = monthly.slice(-3).map((m) => Number(m.total) || 0);
  const avg3 = last3.reduce((a, b) => a + b, 0) / Math.max(1, last3.length);
  const growth = last3.length >= 2 && last3[1] > 0 ? (last3[2] - last3[1]) / last3[1] : 0;
  const forecastNextMonth = Math.round(avg3 * (1 + growth * 0.5));

  const recentPayments = await all<any>(
    `SELECT pay.*, m.name AS member_name FROM payments pay JOIN members m ON m.id = pay.member_id
     ORDER BY pay.date DESC, pay.id DESC LIMIT 6`,
  );

  return {
    scope: "gym",
    totalMembers: allMembers.length,
    activeMembers: active.length,
    expiredMembers: expired.length,
    newThisMonth: newThisMonth.length,
    revenueThisMonth,
    revenueToday,
    checkinsToday,
    insideNow,
    lowStock,
    duesTotal: Number(duesRow?.total ?? 0),
    duesCount: Number(duesRow?.n ?? 0),
    visitorsToday,
    expiringSoon: expiringSoon.slice(0, 8),
    birthdays: allMembers
      .map((m) => ({ m, days: birthdayInDays(m.dob, t) }))
      .filter((x) => x.days !== null && (x.days as number) <= 14)
      .sort((a, b) => (a.days as number) - (b.days as number))
      .slice(0, 8)
      .map((x) => ({
        id: x.m.id,
        name: x.m.name,
        phone: x.m.phone,
        dob: x.m.dob,
        plan_name: x.m.plan_name || "",
        in_days: x.days as number,
      })),
    birthdaysToday: allMembers.filter((m) => birthdayInDays(m.dob, t) === 0).length,
    recentPayments,
    monthly,
    atRisk,
    forecastNextMonth,
    announcements: await activeAnnouncements(),
  };
}

async function dashboardMember(user: SessionUser) {
  const m = user.member_id ? await getMember(user.member_id) : undefined;
  if (!m) {
    return { scope: "member", member: null, announcements: await activeAnnouncements() };
  }
  const t = todayStr();
  const totalPaid = Number(
    (await one<{ total: number }>("SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE member_id = ?", [m.id]))?.total ?? 0,
  );
  const visitsThisMonth = Number(
    (await one<{ n: number }>("SELECT COUNT(*) AS n FROM attendance WHERE member_id = ? AND substr(date, 1, 7) = ?", [
      m.id,
      t.slice(0, 7),
    ]))?.n ?? 0,
  );
  const recentPayments = await all<any>("SELECT * FROM payments WHERE member_id = ? ORDER BY date DESC, id DESC LIMIT 5", [m.id]);
  const workouts = Number((await one<{ n: number }>("SELECT COUNT(*) AS n FROM workout_plans WHERE member_id = ?", [m.id]))?.n ?? 0);
  const diets = Number((await one<{ n: number }>("SELECT COUNT(*) AS n FROM diet_plans WHERE member_id = ?", [m.id]))?.n ?? 0);
  return {
    scope: "member",
    member: m,
    days_left: m.days_left,
    totalPaid,
    visitsThisMonth,
    recentPayments,
    workouts,
    diets,
    referral_code: `REF-${String(m.id).padStart(4, "0")}`,
    balance: Number(m.balance || 0),
    feedback: await all<any>("SELECT * FROM feedback WHERE member_id = ? ORDER BY id DESC LIMIT 5", [m.id]),
    announcements: await activeAnnouncements(),
  };
}

/* ------------------------------- insights ---------------------------- */

async function insightsData() {
  const t = todayStr();
  const now = new Date();
  const monthly: { label: string; total: number }[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    monthly.push({
      label: d.toLocaleString("en-US", { month: "short" }),
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      total: 0,
    } as any);
  }
  const grouped = await all<{ ym: string; total: number }>("SELECT substr(date, 1, 7) AS ym, SUM(amount) AS total FROM payments GROUP BY ym");
  for (const g of grouped) {
    const hit = monthly.find((m: any) => m.key === g.ym);
    if (hit) hit.total = Number(g.total);
  }

  const attRows = await all<{ date: string; n: number }>(
    "SELECT date, COUNT(*) AS n FROM attendance WHERE date >= ? GROUP BY date",
    [addDays(t, -6)],
  );
  const attMap: Record<string, number> = {};
  for (const r of attRows) attMap[r.date] = Number(r.n);
  const attendance7: { label: string; total: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = addDays(t, -i);
    const [y, mm, dd] = d.split("-").map(Number);
    attendance7.push({ label: new Date(y, mm - 1, dd).toLocaleDateString("en-US", { weekday: "short" }), total: attMap[d] || 0 });
  }

  const planSplit = await all<any>(
    `SELECT p.name, COUNT(m.id) AS n
     FROM plans p LEFT JOIN members m ON m.plan_id = p.id AND m.status = 'active' AND m.expiry_date >= ?
     GROUP BY p.id ORDER BY n DESC, p.name`,
    [t],
  );
  const topMembers = await all<any>(
    `SELECT m.id, m.name, COALESCE(SUM(pay.amount), 0) AS total, COUNT(pay.id) AS payments
     FROM members m LEFT JOIN payments pay ON pay.member_id = m.id
     GROUP BY m.id ORDER BY total DESC, m.name LIMIT 5`,
  );
  const methods = await all<any>("SELECT method, COALESCE(SUM(amount), 0) AS total, COUNT(*) AS n FROM payments GROUP BY method ORDER BY total DESC");
  const monthKey = t.slice(0, 7);
  const revenueTotal = Number(
    (await one<{ total: number }>("SELECT COALESCE(SUM(amount), 0) AS total FROM payments"))?.total ?? 0,
  );
  const paymentsCount = Number((await one<{ n: number }>("SELECT COUNT(*) AS n FROM payments"))?.n ?? 0);
  const attendanceThisMonth = Number(
    (await one<{ n: number }>("SELECT COUNT(*) AS n FROM attendance WHERE substr(date, 1, 7) = ?", [monthKey]))?.n ?? 0,
  );
  const membersTotal = Number((await one<{ n: number }>("SELECT COUNT(*) AS n FROM members"))?.n ?? 0);
  const trainersCount = Number((await one<{ n: number }>("SELECT COUNT(*) AS n FROM trainers WHERE active = 1"))?.n ?? 0);
  const bookingsToday = Number((await one<{ n: number }>("SELECT COUNT(*) AS n FROM bookings WHERE date = ?", [t]))?.n ?? 0);
  const revenueThisMonth = Number(
    (await one<{ total: number }>("SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE substr(date, 1, 7) = ?", [monthKey]))?.total ?? 0,
  );
  const expensesThisMonth = Number(
    (await one<{ total: number }>("SELECT COALESCE(SUM(amount), 0) AS total FROM expenses WHERE substr(date, 1, 7) = ?", [monthKey]))?.total ?? 0,
  );
  const expensesTotal = Number(
    (await one<{ total: number }>("SELECT COALESCE(SUM(amount), 0) AS total FROM expenses"))?.total ?? 0,
  );
  const netThisMonth = revenueThisMonth - expensesThisMonth;

  const leaderboard = await all<any>(
    `SELECT m.id, m.name, COUNT(a.id) AS visits, MAX(a.date) AS last_visit
     FROM members m JOIN attendance a ON a.member_id = m.id AND substr(a.date, 1, 7) = ?
     GROUP BY m.id ORDER BY visits DESC, m.name ASC LIMIT 8`,
    [monthKey],
  );
  const referrals = await all<any>(
    `SELECT referred_by, COUNT(*) AS n FROM members WHERE TRIM(referred_by) <> '' GROUP BY referred_by ORDER BY n DESC, referred_by ASC LIMIT 8`,
  );

  return {
    monthly,
    attendance7,
    planSplit,
    topMembers,
    methods,
    leaderboard,
    referrals,
    totals: {
      revenueTotal,
      paymentsCount,
      attendanceThisMonth,
      membersTotal,
      trainersCount,
      bookingsToday,
      revenueThisMonth,
      expensesThisMonth,
      expensesTotal,
      netThisMonth,
    },
  };
}

/* ------------------------------ attendance --------------------------- */

async function checkInMember(memberId: number): Promise<{ ok: boolean; error?: string }> {
  const m = await getMember(memberId);
  if (!m) return { ok: false, error: "Select a valid member." };
  if (m.eff_status === "expired") return { ok: false, error: `${m.name}'s membership has expired. Renew it first.` };
  if (m.eff_status === "frozen") return { ok: false, error: `${m.name}'s membership is frozen.` };
  if (m.eff_status === "inactive") return { ok: false, error: `${m.name}'s membership is inactive.` };
  const t = todayStr();
  const open = await one<{ id: number }>("SELECT id FROM attendance WHERE member_id = ? AND date = ? AND check_out IS NULL", [m.id, t]);
  if (open) return { ok: false, error: `${m.name} is already checked in.` };
  await run("INSERT INTO attendance (member_id, date, check_in) VALUES (?, ?, ?)", [m.id, t, nowTime()]);
  await awardBadges(m.id);
  return { ok: true };
}

async function awardBadges(memberId: number) {
  const m = await getMember(memberId);
  if (!m) return;
  const badges = await all<any>("SELECT * FROM badges");
  const earned = await all<any>("SELECT badge_id FROM member_badges WHERE member_id = ?", [memberId]);
  const earnedSet = new Set(earned.map((e) => Number(e.badge_id)));
  const checkins = Number((await one<{ n: number }>("SELECT COUNT(*) AS n FROM attendance WHERE member_id = ?", [memberId]))?.n ?? 0);
  const referrals = Number((await one<{ n: number }>("SELECT COUNT(*) AS n FROM members WHERE referred_by = ?", [m.name]))?.n ?? 0);
  const tenure = daysBetween(String(m.start_date || "").slice(0, 10), todayStr());
  const challengesDone = Number((await one<{ n: number }>("SELECT COUNT(*) AS n FROM challenge_entries ce JOIN challenges c ON c.id = ce.challenge_id WHERE ce.member_id = ? AND ce.value >= c.target AND c.target > 0", [memberId]))?.n ?? 0);
  for (const b of badges) {
    if (earnedSet.has(Number(b.id))) continue;
    let met = false;
    const type = String(b.threshold_type);
    const val = Number(b.threshold_value);
    if (type === "checkins") met = checkins >= val;
    else if (type === "referrals") met = referrals >= val;
    else if (type === "tenure_days") met = tenure >= val;
    else if (type === "challenges") met = challengesDone >= val;
    if (met) {
      await run("INSERT OR IGNORE INTO member_badges (member_id, badge_id) VALUES (?, ?)", [memberId, b.id]);
    }
  }
}

/* ------------------------------ router ------------------------------- */

async function handleInner(req: NextRequest): Promise<Response> {
  await initDb();
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/api/, "") || "/";
  const method = req.method;

  /* ---------- public ---------- */
  if (method === "GET" && path === "/public/info") {
    const g = await getGymInfo();
    return json({ gym_name: g.gym_name, tagline: g.tagline });
  }
  if (method === "GET" && path === "/health") return json({ ok: true });

  if (method === "POST" && path === "/auth/login") {
    const b = await body(req);
    const username = String(b.username || "").trim().toLowerCase();
    const password = String(b.password || "");
    if (!username || !password) return err("Enter your username and password.");
    const att = loginAttempts.get(username);
    if (att && att.count >= 5 && att.until > Date.now()) {
      return err("Too many failed tries. Try again in 15 minutes.", 429);
    }
    const row = await one<any>("SELECT * FROM users WHERE lower(username) = ?", [username]);
    if (!row || !row.active || !verifyPassword(password, row.password_hash)) {
      const next = {
        count: (att && att.until > Date.now() ? att.count : 0) + 1,
        until: Date.now() + 15 * 60000,
      };
      loginAttempts.set(username, next);
      return err("Wrong username or password.", 401);
    }
    loginAttempts.delete(username);

    // resolve account email for two-step verification
    let toEmail = String(row.email || "").trim();
    if (!toEmail && row.member_id) {
      const m = await one<any>("SELECT email FROM members WHERE id = ?", [row.member_id]);
      toEmail = String(m?.email || "").trim();
    }

    // if the account has an email, require email OTP as a second step
    if (isEmail(toEmail)) {
      const code = String(Math.floor(100000 + Math.random() * 900000));
      const expiresAt = new Date(Date.now() + OTP_TTL_MIN * 60000).toISOString();
      await run("UPDATE otp_codes SET used = 1 WHERE user_id = ? AND used = 0", [row.id]);
      await run("INSERT INTO otp_codes (user_id, code_hash, expires_at, tries, used) VALUES (?, ?, ?, 0, 0)", [
        row.id,
        hashPassword(code),
        expiresAt,
      ]);
      const gym = await getGymInfo();
      const sent = await sendMail({
        to: toEmail,
        subject: `${gym.gym_name} sign-in code`,
        text: `Your one-time sign-in code for ${gym.gym_name} is: ${code}. It expires in ${OTP_TTL_MIN} minutes.`,
        html: emailHtml(gym, "Your sign-in code", `<div style="text-align:center;padding:10px 0"><div style="font-size:34px;font-weight:700;letter-spacing:8px;color:#ff2d3d">${escHtml(code)}</div><p class="note" style="text-align:center">This code expires in ${OTP_TTL_MIN} minutes. If you did not request this, ignore this email.</p></div>`),
      });
      if (!sent.ok) return err(sent.error || "Could not send the email.", 500);
      const masked = toEmail.replace(/^(.{2}).*(@.*)$/, "$1***$2");
      return json({ requires_otp: true, username: row.username, message: `Code sent to ${masked}. It expires in ${OTP_TTL_MIN} minutes.` });
    }

    // no email on account: password-only login (add an email in Settings to enable 2-step verification)
    const user: SessionUser = {
      id: Number(row.id),
      username: row.username,
      name: row.name,
      role: row.role,
      member_id: row.member_id != null ? Number(row.member_id) : null,
    };
    const token = createSessionToken(user);
    return json({ user: publicUser(user), caps: capabilities(user.role), gym: await getGymInfo() }, 200, {
      "Set-Cookie": sessionCookie(token),
    });
  }
  if (method === "POST" && path === "/auth/logout") {
    return json({ ok: true }, 200, { "Set-Cookie": clearSessionCookie() });
  }
  if (method === "GET" && path === "/auth/me") {
    const u = await getUserFromRequest(req);
    if (!u) return err("Not signed in.", 401);
    return json({ user: publicUser(u), caps: capabilities(u.role), gym: await getGymInfo() });
  }

  /* ---------- 2FA completion (email) ---------- */
  if (method === "POST" && path === "/auth/2fa/verify") {
    const b = await body(req);
    const username = String(b.username || "").trim().toLowerCase();
    const code = String(b.code || "").trim();
    if (!username || !code) return err("Enter your username and the code.");
    if (!/^\d{6}$/.test(code)) return err("Enter the 6-digit code.");
    let row: any = await one<any>("SELECT * FROM users WHERE lower(username) = ?", [username]);
    if (!row) row = await one<any>("SELECT * FROM users WHERE lower(email) = ?", [username]);
    if (!row || !row.active) return err("No active account matches.", 404);
    const otp = await one<any>(
      "SELECT * FROM otp_codes WHERE user_id = ? AND used = 0 ORDER BY id DESC LIMIT 1",
      [row.id],
    );
    if (!otp) return err("No code was requested. Sign in again.", 400);
    if (new Date(otp.expires_at).getTime() < Date.now()) {
      await run("UPDATE otp_codes SET used = 1 WHERE id = ?", [otp.id]);
      return err("This code has expired. Sign in again.", 400);
    }
    if (Number(otp.tries) >= OTP_MAX_TRIES) {
      await run("UPDATE otp_codes SET used = 1 WHERE id = ?", [otp.id]);
      return err("Too many wrong tries. Sign in again.", 429);
    }
    if (!verifyPassword(code, otp.code_hash)) {
      await run("UPDATE otp_codes SET tries = tries + 1 WHERE id = ?", [otp.id]);
      const left = OTP_MAX_TRIES - (Number(otp.tries) + 1);
      return err(`Wrong code. ${left} tr${left === 1 ? "y" : "ies"} left.`, 401);
    }
    await run("UPDATE otp_codes SET used = 1 WHERE id = ?", [otp.id]);
    loginAttempts.delete(username);
    const user: SessionUser = {
      id: Number(row.id),
      username: row.username,
      name: row.name,
      role: row.role,
      member_id: row.member_id != null ? Number(row.member_id) : null,
    };
    const token = createSessionToken(user);
    return json({ user: publicUser(user), caps: capabilities(user.role), gym: await getGymInfo() }, 200, {
      "Set-Cookie": sessionCookie(token),
    });
  }

  /* ---------- forgot password ---------- */
  if (method === "POST" && path === "/auth/forgot/request") {
    const b = await body(req);
    const username = String(b.username || "").trim().toLowerCase();
    if (!username) return err("Enter your username or email.");
    let row: any = await one<any>("SELECT * FROM users WHERE lower(username) = ?", [username]);
    if (!row) row = await one<any>("SELECT * FROM users WHERE lower(email) = ?", [username]);
    // generic response to avoid leaking which accounts exist
    if (!row || !row.active) return json({ ok: true, message: "If that account exists, a code was sent." });
    let toEmail = String(row.email || "").trim();
    if (!toEmail && row.member_id) {
      const m = await one<any>("SELECT email FROM members WHERE id = ?", [row.member_id]);
      toEmail = String(m?.email || "").trim();
    }
    if (!isEmail(toEmail)) return json({ ok: true, message: "If that account exists, a code was sent." });
    const att = otpRequests.get(username);
    if (att && att.count >= OTP_REQ_LIMIT && att.until > Date.now()) {
      return err("Too many code requests. Try again in 15 minutes.", 429);
    }
    const next = { count: (att && att.until > Date.now() ? att.count : 0) + 1, until: Date.now() + OTP_REQ_WINDOW };
    otpRequests.set(username, next);
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + OTP_TTL_MIN * 60000).toISOString();
    await run("UPDATE otp_codes SET used = 1 WHERE user_id = ? AND used = 0", [row.id]);
    await run("INSERT INTO otp_codes (user_id, code_hash, expires_at, tries, used) VALUES (?, ?, ?, 0, 0)", [row.id, hashPassword(code), expiresAt]);
    const gym = await getGymInfo();
    const sent = await sendMail({ to: toEmail, subject: `${gym.gym_name} password reset code`, text: `Your password reset code for ${gym.gym_name} is: ${code}. It expires in ${OTP_TTL_MIN} minutes.`, html: emailHtml(gym, "Password reset code", `<div style="text-align:center;padding:10px 0"><div style="font-size:34px;font-weight:700;letter-spacing:8px;color:#ff2d3d">${escHtml(code)}</div><p class="note" style="text-align:center">This code expires in ${OTP_TTL_MIN} minutes. If you did not request this, ignore this email.</p></div>`) });
    if (!sent.ok) return err(sent.error || "Could not send the email.", 500);
    return json({ ok: true, message: "If that account exists, a code was sent." });
  }

  if (method === "POST" && path === "/auth/forgot/reset") {
    const b = await body(req);
    const username = String(b.username || "").trim().toLowerCase();
    const code = String(b.code || "").trim();
    const newPassword = String(b.new_password || "");
    if (!username || !code || !newPassword) return err("Enter your username, code and new password.");
    if (!/^\d{6}$/.test(code)) return err("Enter the 6-digit code.");
    if (newPassword.length < 6) return err("New password must be at least 6 characters.");
    let row: any = await one<any>("SELECT * FROM users WHERE lower(username) = ?", [username]);
    if (!row) row = await one<any>("SELECT * FROM users WHERE lower(email) = ?", [username]);
    if (!row || !row.active) return err("No active account matches.", 404);
    const otp = await one<any>("SELECT * FROM otp_codes WHERE user_id = ? AND used = 0 ORDER BY id DESC LIMIT 1", [row.id]);
    if (!otp) return err("No code was requested. Request a new code.", 400);
    if (new Date(otp.expires_at).getTime() < Date.now()) {
      await run("UPDATE otp_codes SET used = 1 WHERE id = ?", [otp.id]);
      return err("This code has expired. Request a new code.", 400);
    }
    if (Number(otp.tries) >= OTP_MAX_TRIES) {
      await run("UPDATE otp_codes SET used = 1 WHERE id = ?", [otp.id]);
      return err("Too many wrong tries. Request a new code.", 429);
    }
    if (!verifyPassword(code, otp.code_hash)) {
      await run("UPDATE otp_codes SET tries = tries + 1 WHERE id = ?", [otp.id]);
      const left = OTP_MAX_TRIES - (Number(otp.tries) + 1);
      return err(`Wrong code. ${left} tr${left === 1 ? "y" : "ies"} left.`, 401);
    }
    await run("UPDATE otp_codes SET used = 1 WHERE id = ?", [otp.id]);
    await run("UPDATE users SET password_hash = ? WHERE id = ?", [hashPassword(newPassword), row.id]);
    await audit(row as any, "password", "Reset password via email code");
    return json({ ok: true, message: "Password reset. You can now sign in." });
  }

  /* ---------- auth required ---------- */
  const user = await getUserFromRequest(req);
  if (!user) return err("Please sign in.", 401);
  const caps = capabilities(user.role);
  const isMember = user.role === "member";

  if (method === "POST" && path === "/auth/change-password") {
    const b = await body(req);
    const row = await one<any>("SELECT * FROM users WHERE id = ?", [user.id]);
    if (!row || !verifyPassword(String(b.current || ""), row.password_hash)) return err("Current password is wrong.");
    const next = String(b.next || "");
    if (next.length < 6) return err("New password must be at least 6 characters.");
    await run("UPDATE users SET password_hash = ? WHERE id = ?", [hashPassword(next), user.id]);
    await audit(user, "password", "Changed own password");
    return json({ ok: true });
  }

  /* ============================== DASHBOARD ============================ */
  if (method === "GET" && path === "/dashboard") {
    return json(isMember ? await dashboardMember(user) : await dashboardGym());
  }

  /* ================================ PLANS ============================== */
  if (method === "GET" && path === "/plans") {
    const plans = await all<any>(
      `SELECT p.*, (SELECT COUNT(*) FROM members m WHERE m.plan_id = p.id) AS member_count
       FROM plans p ORDER BY p.duration_months ASC, p.price ASC`,
    );
    return json(plans);
  }
  if (method === "POST" && path === "/plans") {
    if (!caps.manage_plans) return forbidden();
    const b = await body(req);
    const name = String(b.name || "").trim();
    const months = Number(b.duration_months);
    const price = Number(b.price);
    if (!name) return err("Plan name is required.");
    if (!Number.isInteger(months) || months < 1 || months > 120) return err("Duration must be 1 to 120 months.");
    if (!(price >= 0)) return err("Price must be 0 or more.");
    const res = await run("INSERT INTO plans (name, duration_months, price, description, active) VALUES (?, ?, ?, ?, ?)", [
      name,
      months,
      price,
      String(b.description || "").trim(),
      b.active === false ? 0 : 1,
    ]);
    await audit(user, "plan", `Created plan ${name}`);
    return json({ id: res.id }, 201);
  }
  const planMatch = path.match(/^\/plans\/(\d+)$/);
  if (planMatch) {
    if (!caps.manage_plans) return forbidden();
    const id = Number(planMatch[1]);
    const plan = await one<any>("SELECT * FROM plans WHERE id = ?", [id]);
    if (!plan) return notFound();
    if (method === "PUT") {
      const b = await body(req);
      const name = b.name !== undefined ? String(b.name).trim() : plan.name;
      const months = b.duration_months !== undefined ? Number(b.duration_months) : plan.duration_months;
      const price = b.price !== undefined ? Number(b.price) : plan.price;
      if (!name) return err("Plan name is required.");
      if (!Number.isInteger(months) || months < 1 || months > 120) return err("Duration must be 1 to 120 months.");
      if (!(price >= 0)) return err("Price must be 0 or more.");
      await run("UPDATE plans SET name = ?, duration_months = ?, price = ?, description = ?, active = ? WHERE id = ?", [
        name,
        months,
        price,
        b.description !== undefined ? String(b.description).trim() : plan.description,
        b.active !== undefined ? (b.active ? 1 : 0) : plan.active,
        id,
      ]);
      await audit(user, "plan", `Updated plan ${name}`);
      return json({ ok: true });
    }
    if (method === "DELETE") {
      await run("DELETE FROM plans WHERE id = ?", [id]);
      await audit(user, "plan", `Deleted plan ${plan.name}`);
      return json({ ok: true });
    }
  }

  /* =============================== COUPONS ============================ */
  if (method === "GET" && path === "/coupons") {
    if (!caps.manage_plans && !caps.manage_payments) return forbidden();
    return json(await all<any>("SELECT * FROM coupons ORDER BY id DESC"));
  }
  if (method === "POST" && path === "/coupons/validate") {
    if (!caps.manage_members && !caps.manage_payments) return forbidden();
    const b = await body(req);
    const price = Number(b.price);
    if (!(price >= 0)) return err("Price must be 0 or more.");
    const res = await applyCoupon(b.code, price);
    if (res.error) return err(res.error);
    if (!res.coupon) return err("Enter a discount code.");
    return json({
      code: res.coupon.code,
      type: res.coupon.type,
      value: res.coupon.value,
      discount: res.discount,
      total: price - res.discount,
    });
  }
  if (method === "POST" && path === "/coupons") {
    if (!caps.manage_plans) return forbidden();
    const b = await body(req);
    const code = String(b.code || "").trim().toUpperCase();
    if (!/^[A-Z0-9_-]{3,20}$/.test(code)) return err("Code must be 3 to 20 characters: letters, numbers, dash or underscore.");
    const type = b.type === "flat" ? "flat" : "percent";
    const value = Number(b.value);
    if (!(value > 0)) return err("Discount value must be more than 0.");
    if (type === "percent" && value > 100) return err("Percent discount cannot be more than 100.");
    if (type === "flat" && value > 100000) return err("Flat discount is too large.");
    const expires = b.expires_on ? String(b.expires_on) : "";
    if (expires && !isDate(expires)) return err("Enter a valid expiry date or leave it empty.");
    const dup = await one<{ id: number }>("SELECT id FROM coupons WHERE upper(code) = ?", [code]);
    if (dup) return err("That code already exists.");
    const res = await run("INSERT INTO coupons (code, type, value, active, expires_on) VALUES (?, ?, ?, ?, ?)", [
      code,
      type,
      value,
      b.active === false ? 0 : 1,
      expires,
    ]);
    await audit(user, "coupon", `Created discount code ${code}`);
    return json({ id: res.id }, 201);
  }
  const couponMatch = path.match(/^\/coupons\/(\d+)$/);
  if (couponMatch) {
    if (!caps.manage_plans) return forbidden();
    const id = Number(couponMatch[1]);
    const row = await one<any>("SELECT * FROM coupons WHERE id = ?", [id]);
    if (!row) return notFound();
    if (method === "PUT") {
      const b = await body(req);
      const type = b.type === "flat" ? "flat" : b.type === "percent" ? "percent" : row.type;
      const value = b.value !== undefined ? Number(b.value) : Number(row.value);
      if (!(value > 0)) return err("Discount value must be more than 0.");
      if (type === "percent" && value > 100) return err("Percent discount cannot be more than 100.");
      const expires = b.expires_on !== undefined ? String(b.expires_on || "") : row.expires_on;
      if (expires && !isDate(expires)) return err("Enter a valid expiry date or leave it empty.");
      await run("UPDATE coupons SET type = ?, value = ?, active = ?, expires_on = ? WHERE id = ?", [
        type,
        value,
        b.active !== undefined ? (b.active ? 1 : 0) : row.active,
        expires,
        id,
      ]);
      return json({ ok: true });
    }
    if (method === "DELETE") {
      await run("DELETE FROM coupons WHERE id = ?", [id]);
      await audit(user, "coupon", `Deleted discount code ${row.code}`);
      return json({ ok: true });
    }
  }

  /* =============================== MEMBERS ============================= */
  if (method === "GET" && path === "/members") {
    const search = (url.searchParams.get("search") || "").trim().toLowerCase();
    const status = url.searchParams.get("status") || "all";
    let rows = await memberRows();
    if (isMember) rows = rows.filter((m) => m.id === user.member_id);
    if (search) {
      rows = rows.filter(
        (m) =>
          String(m.name).toLowerCase().includes(search) ||
          String(m.phone).toLowerCase().includes(search) ||
          String(m.email || "").toLowerCase().includes(search),
      );
    }
    if (status !== "all") rows = rows.filter((m) => m.eff_status === status);
    return json(rows);
  }

  if (method === "GET" && path === "/members/export/csv") {
    if (isMember) return forbidden();
    const rows = await memberRows();
    const cols = ["Name", "Phone", "Email", "Gender", "Plan", "Start date", "Expiry date", "Status", "Referred by", "Date of birth", "Notes"];
    const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [
      cols.join(","),
      ...rows.map((m: any) =>
        [m.name, m.phone, m.email, m.gender, m.plan_name || "", m.start_date, m.expiry_date, m.eff_status, m.referred_by, m.dob || "", m.notes].map(cell).join(","),
      ),
    ].join("\n");
    return new Response(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="abf-members-${todayStr()}.csv"`,
      },
    });
  }

  if (method === "GET" && path === "/payments/export/csv") {
    if (isMember) return forbidden();
    const rows = await all<any>(
      `SELECT pay.*, m.name AS member_name, m.phone AS member_phone
       FROM payments pay JOIN members m ON m.id = pay.member_id ORDER BY pay.date DESC, pay.id DESC`,
    );
    return csvResponse(
      `abf-payments-${todayStr()}.csv`,
      ["Invoice", "Member", "Phone", "Amount", "Method", "Date", "Note"],
      rows.map((p) => [p.invoice_no, p.member_name, p.member_phone, p.amount, p.method, p.date, p.note]),
    );
  }

  if (method === "GET" && path === "/expenses/export/csv") {
    if (!caps.manage_payments && !caps.view_insights) return forbidden();
    const rows = await all<any>("SELECT * FROM expenses ORDER BY date DESC, id DESC");
    return csvResponse(
      `abf-expenses-${todayStr()}.csv`,
      ["Date", "Title", "Category", "Amount", "Method", "Note"],
      rows.map((x) => [x.date, x.title, x.category, x.amount, x.method, x.note]),
    );
  }

  if (method === "GET" && path === "/leads/export/csv") {
    if (!caps.manage_members) return forbidden();
    const rows = await all<any>("SELECT * FROM leads ORDER BY id DESC");
    return csvResponse(
      `abf-leads-${todayStr()}.csv`,
      ["Name", "Phone", "Goal", "Source", "Status", "Follow-up", "Notes"],
      rows.map((l) => [l.name, l.phone, l.goal, l.source, l.status, l.follow_up, l.notes]),
    );
  }

  if (method === "GET" && path === "/attendance/export/csv") {
    if (!caps.manage_attendance && !caps.view_audit) return forbidden();
    const rows = await all<any>(
      `SELECT a.*, m.name AS member_name, m.phone AS member_phone
       FROM attendance a JOIN members m ON m.id = a.member_id ORDER BY a.date DESC, a.id DESC LIMIT 2000`,
    );
    return csvResponse(
      `abf-attendance-${todayStr()}.csv`,
      ["Date", "Member", "Phone", "Check-in", "Check-out"],
      rows.map((a) => [a.date, a.member_name, a.member_phone, a.check_in, a.check_out || ""]),
    );
  }

  if (method === "GET" && path === "/sales/export/csv") {
    if (!caps.manage_store && !caps.view_insights) return forbidden();
    const rows = await all<any>(
      `SELECT s.*, p.name AS product_name, m.name AS member_name
       FROM sales s LEFT JOIN products p ON p.id = s.product_id
       LEFT JOIN members m ON m.id = s.member_id ORDER BY s.date DESC, s.id DESC LIMIT 2000`,
    );
    return csvResponse(
      `abf-store-sales-${todayStr()}.csv`,
      ["Date", "Product", "Member", "Qty", "Unit price", "Total", "Method"],
      rows.map((s) => [s.date, s.product_name || "", s.member_name || "Walk-in", s.qty, s.unit_price, s.total, s.method]),
    );
  }

  if (method === "GET" && path === "/export/backup.json") {
    if (!caps.manage_settings) return forbidden();
    const tables = [
      "settings",
      "plans",
      "members",
      "payments",
      "attendance",
      "trainers",
      "classes",
      "bookings",
      "pt_sessions",
      "workout_plans",
      "diet_plans",
      "products",
      "sales",
      "announcements",
      "expenses",
      "equipment",
      "progress",
      "leads",
      "visitors",
      "challenges",
      "challenge_entries",
      "workout_logs",
      "orders",
      "feedback",
    ];
    const data: Record<string, unknown> = { exported_at: new Date().toISOString(), gym: await getGymInfo() };
    for (const t of tables) data[t] = await all<any>(`SELECT * FROM ${t}`);
    await audit(user, "backup", "Downloaded full data backup");
    return new Response(JSON.stringify(data, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="abf-backup-${todayStr()}.json"`,
      },
    });
  }

  if (method === "POST" && path === "/members/import") {
    if (!caps.manage_members) return forbidden();
    const b = await body(req);
    const input = Array.isArray(b.rows) ? b.rows : [];
    if (!input.length) return err("No rows found in the file.");
    if (input.length > 500) return err("Import up to 500 members at a time.");
    const plans = await all<any>("SELECT * FROM plans ORDER BY id ASC");
    if (!plans.length) return err("Add a membership plan first.");
    let imported = 0;
    const skipped: string[] = [];
    for (const raw of input.slice(0, 500)) {
      const name = String(raw.name || "").trim();
      const phone = String(raw.phone || "").trim();
      if (!name || !phone) {
        skipped.push(`${name || "Row"}: name and phone are required`);
        continue;
      }
      const dup = await one<{ id: number }>("SELECT id FROM members WHERE phone = ?", [phone]);
      if (dup) {
        skipped.push(`${name}: phone ${phone} already exists`);
        continue;
      }
      const planName = String(raw.plan || "").trim().toLowerCase();
      const plan = plans.find((p) => String(p.name).toLowerCase() === planName) || plans[0];
      const start = isDate(raw.start_date) ? raw.start_date : todayStr();
      const expiry = addMonths(start, Number(plan.duration_months));
      await run(
        `INSERT INTO members (name, phone, email, gender, plan_id, start_date, expiry_date, status, notes, referred_by, qr_token)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?)`,
        [
          name,
          phone,
          String(raw.email || "").trim(),
          String(raw.gender || ""),
          plan.id,
          start,
          expiry,
          String(raw.notes || "").trim(),
          String(raw.referred_by || "").trim(),
          randomToken(12),
        ],
      );
      imported += 1;
    }
    await audit(user, "member", `Imported ${imported} member${imported === 1 ? "" : "s"} from CSV`);
    return json({ imported, skipped: skipped.slice(0, 20) }, 201);
  }

  if (method === "POST" && path === "/members") {
    if (!caps.manage_members) return forbidden();
    const b = await body(req);
    const name = String(b.name || "").trim();
    const phone = String(b.phone || "").trim();
    const email = String(b.email || "").trim();
    if (!name) return err("Name is required.");
    if (!phone) return err("Phone is required.");
    if (!isEmail(email)) return err("A valid email is required.");
    const plan = await one<any>("SELECT * FROM plans WHERE id = ?", [Number(b.plan_id)]);
    if (!plan) return err("Select a valid plan.");
    const start = isDate(b.start_date) ? b.start_date : todayStr();
    const expiry = addMonths(start, Number(plan.duration_months));
    const height = numOrNull(b.height_cm);
    const rawDob = String(b.dob || "").trim();
    if (rawDob && !isDate(rawDob)) return err("Enter a valid date of birth.");
    const dob = rawDob;
    if (dob && dob > todayStr()) return err("Date of birth cannot be in the future.");
    const coupon = await applyCoupon(b.coupon_code, Number(plan.price));
    if (coupon.error) return err(coupon.error);
    const finalPrice = Number(plan.price) - coupon.discount;
    let balance = 0;
    let paid = 0;
    if (b.record_payment !== false) {
      paid = b.amount_paid === undefined || b.amount_paid === null || b.amount_paid === "" ? finalPrice : Number(b.amount_paid);
      if (!(paid >= 0) || !Number.isFinite(paid)) return err("Amount paid must be 0 or more.");
      balance = Math.max(0, finalPrice - paid);
    }
    const photo = String(b.photo || "").trim();
    const familyGroupId = b.family_group_id ? Number(b.family_group_id) : null;
    const res = await run(
      `INSERT INTO members (name, phone, email, gender, plan_id, start_date, expiry_date, status, notes, referred_by, qr_token, balance, height_cm, dob, photo, family_group_id, address, area, city, pincode)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        phone,
        email,
        String(b.gender || ""),
        plan.id,
        start,
        expiry,
        String(b.notes || "").trim(),
        String(b.referred_by || "").trim(),
        randomToken(12),
        balance,
        height,
        dob,
        photo,
        familyGroupId,
        String(b.address || "").trim(),
        String(b.area || "").trim(),
        String(b.city || "").trim(),
        String(b.pincode || "").trim(),
      ],
    );
    let invoiceNo = "";
    if (paid > 0) {
      invoiceNo = await nextInvoice();
      await run("INSERT INTO payments (invoice_no, member_id, amount, method, date, note, received_by) VALUES (?, ?, ?, ?, ?, ?, ?)", [
        invoiceNo,
        res.id,
        paid,
        pickMethod(b.payment_method),
        start,
        `New membership — ${plan.name}${coupon.discount > 0 ? ` · ${coupon.coupon.code} (−₹${coupon.discount})` : ""}`,
        user.name,
      ]);
      const pts2 = Math.floor(paid / 100);
      if (pts2 > 0) {
        await run("INSERT INTO loyalty (member_id, points) VALUES (?, ?) ON CONFLICT(member_id) DO UPDATE SET points = points + excluded.points, updated_at = datetime('now')", [res.id, pts2]);
        await run("INSERT INTO loyalty_tx (member_id, points, reason) VALUES (?, ?, ?)", [res.id, pts2, `New membership ${invoiceNo}`]);
      }
    }
    if (coupon.coupon) await run("UPDATE coupons SET used_count = used_count + 1 WHERE id = ?", [coupon.coupon.id]);
    const memberCode = `ABF${res.id}`;
    await run("UPDATE members SET member_code = ? WHERE id = ?", [memberCode, res.id]);
    // create a login account for the member: username = member id, password = date of birth (DDMMYYYY)
    let memberUsername = "";
    let memberPassword = "";
    if (dob) {
      const parts = dob.split("-");
      if (parts.length === 3) {
        memberUsername = `ABF${res.id}`;
        memberPassword = `${parts[2]}${parts[1]}${parts[0]}`;
        const exists = await one<{ id: number }>("SELECT id FROM users WHERE lower(username) = ?", [memberUsername.toLowerCase()]);
        if (!exists) {
          await run("INSERT INTO users (username, password_hash, name, email, role, member_id, active) VALUES (?, ?, ?, ?, 'member', ?, 1)", [
            memberUsername,
            hashPassword(memberPassword),
            name,
            email,
            res.id,
          ]);
        }
      }
    }
    // send welcome letter + receipt by email
    const g = await getGymInfo();
    const welcomeRows = rowsHtml([
      ["Member", name],
      ["Plan", `${plan.name} (${plan.duration_months} month${plan.duration_months === 1 ? "" : "s"})`],
      ["Start date", start],
      ["Expiry date", expiry],
      ["Phone", phone],
      ["Email", email],
      ...(paid > 0 ? [["Amount paid", `₹${paid}`] as [string, string], ["Invoice", invoiceNo] as [string, string], ["Received by", user.name] as [string, string]] : []),
      ...(balance > 0 ? [["Pending balance", `₹${balance}`] as [string, string]] : []),
      ...(memberUsername ? [["Login username", memberUsername] as [string, string], ["Login password", memberPassword] as [string, string]] : []),
    ]);
    const welcomeHtml = emailHtml(g, "Welcome to the gym", welcomeRows + `<p class="note">We are glad to have you. Keep this email as your membership receipt. Visit the front desk with any questions.</p>${memberUsername ? `<p class="note"><strong>Login details:</strong> Username <strong>${escHtml(memberUsername)}</strong>, Password <strong>${escHtml(memberPassword)}</strong> (your date of birth in DDMMYYYY). Change your password after first sign-in.</p>` : ""}`);
    try {
      const pdfBuf = await buildReceiptPdf({
        gym: g,
        title: "Welcome & Membership Receipt",
        invoice: invoiceNo || "MEMBER",
        date: start,
        rows: [
          ["Member", name],
          ["Member ID", memberCode],
          ["Plan", `${plan.name} (${plan.duration_months} month${plan.duration_months === 1 ? "" : "s"})`],
          ["Start date", start],
          ["Expiry date", expiry],
          ["Phone", phone],
          ["Email", email],
          ...(paid > 0 ? [["Amount paid", `Rs. ${paid}`] as [string, string], ["Invoice", invoiceNo] as [string, string], ["Received by", user.name] as [string, string]] : []),
          ...(balance > 0 ? [["Pending balance", `Rs. ${balance}`] as [string, string]] : []),
          ...(memberUsername ? [["Login username", memberUsername] as [string, string], ["Login password", memberPassword] as [string, string]] : []),
        ],
        total: paid > 0 ? `Rs. ${paid}` : undefined,
        note: "Welcome to the gym. Keep this PDF as your membership receipt.",
      });
      await sendMail({ to: email, subject: `Welcome to ${g.gym_name} — ${name}`, text: `Welcome to ${g.gym_name}, ${name}!`, html: welcomeHtml, attachments: [{ filename: `welcome-${name.replace(/\s+/g, "-")}.pdf`, content: pdfBuf, contentType: "application/pdf" }] });
    } catch { /* do not block */ }
    if (b.referred_by) {
      const ref = await one<{ id: number }>("SELECT id FROM members WHERE name = ? LIMIT 1", [String(b.referred_by).trim()]);
      if (ref) await awardBadges(Number(ref.id));
    }
    await awardBadges(res.id);
    await audit(user, "member", `Added member ${name} on ${plan.name}${balance > 0 ? ` (balance ₹${balance})` : ""}${coupon.coupon ? ` · code ${coupon.coupon.code}` : ""}`);
    return json(await getMember(res.id), 201);
  }

  const memberMatch = path.match(/^\/members\/(\d+)$/);
  if (memberMatch) {
    const id = Number(memberMatch[1]);
    const member = await getMember(id);
    if (!member) return notFound();
    if (method === "GET") {
      if (isMember && member.id !== user.member_id) return forbidden();
      return json(member);
    }
    if (method === "PUT") {
      if (!caps.manage_members) return forbidden();
      const b = await body(req);
      const name = b.name !== undefined ? String(b.name).trim() : member.name;
      const phone = b.phone !== undefined ? String(b.phone).trim() : member.phone;
      const email = b.email !== undefined ? String(b.email).trim() : (member.email || "");
      if (!name) return err("Name is required.");
      if (!phone) return err("Phone is required.");
      if (!isEmail(email)) return err("A valid email is required.");
      const planId = b.plan_id !== undefined ? Number(b.plan_id) : member.plan_id;
      const plan = planId ? await one<any>("SELECT * FROM plans WHERE id = ?", [planId]) : null;
      if (planId && !plan) return err("Select a valid plan.");
      const start = isDate(b.start_date) ? b.start_date : member.start_date;
      const status = ["active", "frozen", "inactive"].includes(b.status) ? b.status : member.status;
      let expiry = isDate(b.expiry_date) ? b.expiry_date : member.expiry_date;
      if (plan && (planId !== member.plan_id || start !== member.start_date || !isDate(b.expiry_date))) {
        expiry = addMonths(start, Number(plan.duration_months));
      }
      const height = b.height_cm !== undefined ? numOrNull(b.height_cm) : member.height_cm;
      if (height !== null && (!(height > 0) || !Number.isFinite(height))) return err("Height must be a number of 1 or more.");
      let dob = member.dob || "";
      if (b.dob !== undefined) {
        if (b.dob === "" || b.dob === null) dob = "";
        else if (!isDate(b.dob)) return err("Enter a valid date of birth.");
        else if (b.dob > todayStr()) return err("Date of birth cannot be in the future.");
        else dob = b.dob;
      }
      const frozenUntil = status === "frozen" ? (member.status === "frozen" ? member.frozen_until || "" : "") : "";
      const photo = b.photo !== undefined ? String(b.photo).trim() : (member.photo || "");
      const familyGroupId = b.family_group_id !== undefined ? (b.family_group_id ? Number(b.family_group_id) : null) : member.family_group_id;
      const address = b.address !== undefined ? String(b.address).trim() : (member.address || "");
      const area = b.area !== undefined ? String(b.area).trim() : (member.area || "");
      const city = b.city !== undefined ? String(b.city).trim() : (member.city || "");
      const pincode = b.pincode !== undefined ? String(b.pincode).trim() : (member.pincode || "");
      await run(
        `UPDATE members SET name = ?, phone = ?, email = ?, gender = ?, plan_id = ?, start_date = ?, expiry_date = ?, status = ?, notes = ?, referred_by = ?, height_cm = ?, dob = ?, frozen_until = ?, photo = ?, family_group_id = ?, address = ?, area = ?, city = ?, pincode = ? WHERE id = ?`,
        [
          name,
          phone,
          email,
          b.gender !== undefined ? String(b.gender) : member.gender,
          planId || null,
          start,
          expiry,
          status,
          b.notes !== undefined ? String(b.notes).trim() : member.notes,
          b.referred_by !== undefined ? String(b.referred_by).trim() : member.referred_by,
          height,
          dob,
          frozenUntil,
          photo,
          familyGroupId,
          address,
          area,
          city,
          pincode,
          id,
        ],
      );
      await audit(user, "member", `Updated member ${name}`);
      return json(await getMember(id));
    }
    if (method === "DELETE") {
      if (!caps.manage_members) return forbidden();
      await run("DELETE FROM members WHERE id = ?", [id]);
      await audit(user, "member", `Deleted member ${member.name}`);
      return json({ ok: true });
    }
  }

  const qrMatch = path.match(/^\/members\/(\d+)\/qr$/);
  if (qrMatch && method === "GET") {
    const id = Number(qrMatch[1]);
    const member = await getMember(id);
    if (!member) return notFound();
    if (isMember && member.id !== user.member_id) return forbidden();
    let token = member.qr_token;
    if (!token) {
      token = randomToken(12);
      await run("UPDATE members SET qr_token = ? WHERE id = ?", [token, id]);
    }
    const qr = await QRCode.toDataURL(token, { width: 320, margin: 1, errorCorrectionLevel: "M" });
    return json({ token, qr, member });
  }

  const renewMatch = path.match(/^\/members\/(\d+)\/renew$/);
  if (renewMatch && method === "POST") {
    if (!caps.manage_payments) return forbidden();
    const id = Number(renewMatch[1]);
    const member = await getMember(id);
    if (!member) return notFound();
    const b = await body(req);
    const plan = await one<any>("SELECT * FROM plans WHERE id = ?", [Number(b.plan_id ?? member.plan_id)]);
    if (!plan) return err("Select a valid plan.");
    const t = todayStr();
    let start: string;
    if (isDate(b.start_date)) start = b.start_date;
    else if (member.eff_status === "active" && member.expiry_date >= t) start = member.expiry_date;
    else start = t;
    const expiry = addMonths(start, Number(plan.duration_months));
    const invoice = await nextInvoice();
    const coupon = await applyCoupon(b.coupon_code, Number(plan.price));
    if (coupon.error) return err(coupon.error);
    const finalPrice = Number(plan.price) - coupon.discount;
    const paid =
      b.amount_paid === undefined || b.amount_paid === null || b.amount_paid === "" ? finalPrice : Number(b.amount_paid);
    if (!(paid >= 0) || !Number.isFinite(paid)) return err("Amount paid must be 0 or more.");
    const extraDue = Math.max(0, finalPrice - paid);
    await run("UPDATE members SET plan_id = ?, start_date = ?, expiry_date = ?, status = 'active', frozen_until = '', balance = COALESCE(balance, 0) + ? WHERE id = ?", [
      plan.id,
      start,
      expiry,
      extraDue,
      id,
    ]);
    if (paid > 0) {
      await run("INSERT INTO payments (invoice_no, member_id, amount, method, date, note, received_by) VALUES (?, ?, ?, ?, ?, ?, ?)", [
        invoice,
        id,
        paid,
        pickMethod(b.method),
        t,
        String(b.note || "").trim() || `Renewal — ${plan.name}${coupon.discount > 0 ? ` · ${coupon.coupon.code} (−₹${coupon.discount})` : ""}`,
        user.name,
      ]);
    }
    if (coupon.coupon) await run("UPDATE coupons SET used_count = used_count + 1 WHERE id = ?", [coupon.coupon.id]);
    // send receipt by email
    const gm = await getGymInfo();
    if (isEmail(member.email)) {
      try {
        const r = rowsHtml([
          ["Member", member.name],
          ["Plan", `${plan.name} (${plan.duration_months} month${plan.duration_months === 1 ? "" : "s"})`],
          ["New expiry", expiry],
          ["Amount paid", `₹${paid}`],
          ["Invoice", invoice],
          ["Received by", user.name],
          ...(extraDue > 0 ? [["Pending balance", `₹${extraDue}`] as [string, string]] : []),
        ]);
        const html = emailHtml(gm, "Membership renewal receipt", r + `<p class="note">Thank you for renewing. Keep this email as your receipt.</p>`);
        const pdfBuf = await buildReceiptPdf({
          gym: gm,
          title: "Membership Renewal Receipt",
          invoice,
          date: t,
          rows: [
            ["Member", member.name],
            ...(member.member_code ? [["Member ID", member.member_code] as [string, string]] : []),
            ...(member.phone ? [["Phone", member.phone] as [string, string]] : []),
            ["Plan", `${plan.name} (${plan.duration_months} month${plan.duration_months === 1 ? "" : "s"})`],
            ["New expiry", expiry],
            ["Amount paid", `Rs. ${paid}`],
            ["Invoice", invoice],
            ["Received by", user.name],
            ...(extraDue > 0 ? [["Pending balance", `Rs. ${extraDue}`] as [string, string]] : []),
          ],
          total: `Rs. ${paid}`,
          note: "Thank you for renewing. Keep this PDF as your receipt.",
        });
        await sendMail({ to: member.email, subject: `${gm.gym_name} renewal receipt — ${invoice}`, text: `Renewal receipt ${invoice}`, html, attachments: [{ filename: `renewal-${invoice}.pdf`, content: pdfBuf, contentType: "application/pdf" }] });
      } catch { /* ignore */ }
    }
    await audit(user, "member", `Renewed ${member.name} on ${plan.name} (${invoice})${extraDue > 0 ? ` · balance ₹${extraDue}` : ""}${coupon.coupon ? ` · code ${coupon.coupon.code}` : ""}`);
    return json({ member: await getMember(id), invoice_no: invoice, balance: Number(member.balance || 0) + extraDue });
  }

  const collectMatch = path.match(/^\/members\/(\d+)\/collect$/);
  if (collectMatch && method === "POST") {
    if (!caps.manage_payments) return forbidden();
    const id = Number(collectMatch[1]);
    const member = await getMember(id);
    if (!member) return notFound();
    const balance = Number(member.balance || 0);
    if (!(balance > 0)) return err("This member has no pending balance.");
    const b = await body(req);
    const amount = Number(b.amount);
    if (!(amount > 0)) return err("Amount must be more than 0.");
    if (amount > balance) return err(`Amount cannot be more than the balance of ₹${balance}.`);
    const invoice = await nextInvoice();
    await run("INSERT INTO payments (invoice_no, member_id, amount, method, date, note, received_by) VALUES (?, ?, ?, ?, ?, ?, ?)", [
      invoice,
      id,
      amount,
      pickMethod(b.method),
      isDate(b.date) ? b.date : todayStr(),
      String(b.note || "").trim() || "Balance collected",
      user.name,
    ]);
    await run("UPDATE members SET balance = ? WHERE id = ?", [balance - amount, id]);
    const gm = await getGymInfo();
    if (isEmail(member.email)) {
      try {
        const r = rowsHtml([
          ["Member", member.name],
          ["Amount", `Rs. ${amount}`],
          ["Invoice", invoice],
          ["Date", isDate(b.date) ? b.date : todayStr()],
          ["Method", pickMethod(b.method)],
          ["Received by", user.name],
          ["Note", "Balance collected"],
        ]);
        const html = emailHtml(gm, "Payment receipt", r + `<p class="note">Thank you for your payment.</p>`);
        const pdfBuf = await buildReceiptPdf({
          gym: gm,
          title: "Payment Receipt",
          invoice,
          date: isDate(b.date) ? b.date : todayStr(),
          rows: [
            ["Member", member.name],
            ...(member.member_code ? [["Member ID", member.member_code] as [string, string]] : []),
            ...(member.phone ? [["Phone", member.phone] as [string, string]] : []),
            ["Amount", `Rs. ${amount}`],
            ["Invoice", invoice],
            ["Date", isDate(b.date) ? b.date : todayStr()],
            ["Method", pickMethod(b.method)],
            ["Received by", user.name],
            ["Note", "Balance collected"],
          ],
          total: `Rs. ${amount}`,
          note: "Thank you for your payment. Keep this PDF as your receipt.",
        });
        await sendMail({ to: member.email, subject: `${gm.gym_name} payment receipt — ${invoice}`, text: `Payment receipt ${invoice}`, html, attachments: [{ filename: `payment-${invoice}.pdf`, content: pdfBuf, contentType: "application/pdf" }] });
      } catch { /* ignore */ }
    }
    await audit(user, "payment", `Collected balance ₹${amount} from ${member.name} (${invoice})`);
    return json({ ok: true, invoice_no: invoice, balance: balance - amount }, 201);
  }

  const freezeMatch = path.match(/^\/members\/(\d+)\/freeze$/);
  if (freezeMatch && method === "POST") {
    if (!caps.manage_members) return forbidden();
    const id = Number(freezeMatch[1]);
    const member = await getMember(id);
    if (!member) return notFound();
    if (member.eff_status !== "active") return err("Only active members can be frozen.");
    const b = await body(req);
    const days = Number(b.days);
    if (!Number.isInteger(days) || days < 1 || days > 180) return err("Freeze days must be a whole number from 1 to 180.");
    const reason = String(b.reason || "").trim().slice(0, 200);
    const t = todayStr();
    const until = addDays(t, days);
    const newExpiry = addDays(member.expiry_date, days);
    await run("UPDATE members SET status = 'frozen', frozen_until = ?, expiry_date = ? WHERE id = ?", [until, newExpiry, id]);
    await audit(user, "member", `Froze ${member.name} for ${days} day${days === 1 ? "" : "s"} (until ${until})${reason ? ` · ${reason}` : ""}`);
    return json(await getMember(id));
  }

  const unfreezeMatch = path.match(/^\/members\/(\d+)\/unfreeze$/);
  if (unfreezeMatch && method === "POST") {
    if (!caps.manage_members) return forbidden();
    const id = Number(unfreezeMatch[1]);
    const member = await getMember(id);
    if (!member) return notFound();
    if (member.status !== "frozen") return err("This member is not frozen.");
    await run("UPDATE members SET status = 'active', frozen_until = '' WHERE id = ?", [id]);
    await audit(user, "member", `Unfroze ${member.name}`);
    return json(await getMember(id));
  }

  /* ============================== PAYMENTS ============================= */
  if (method === "GET" && path === "/payments") {
    const s = (url.searchParams.get("search") || "").trim().toLowerCase();
    let rows = await all<any>(
      `SELECT pay.*, m.name AS member_name, m.phone AS member_phone, m.email AS member_email
       FROM payments pay JOIN members m ON m.id = pay.member_id
       ORDER BY pay.date DESC, pay.id DESC`,
    );
    if (isMember) rows = rows.filter((r) => r.member_id === user.member_id);
    if (s) {
      rows = rows.filter(
        (r) =>
          String(r.invoice_no).toLowerCase().includes(s) ||
          String(r.member_name).toLowerCase().includes(s) ||
          String(r.note || "").toLowerCase().includes(s) ||
          String(r.method).toLowerCase().includes(s),
      );
    }
    return json(rows);
  }
  if (method === "POST" && path === "/payments") {
    if (!caps.manage_payments) return forbidden();
    const b = await body(req);
    const member = await getMember(Number(b.member_id));
    if (!member) return err("Select a valid member.");
    const amount = Number(b.amount);
    if (!(amount > 0)) return err("Amount must be more than 0.");
    const invoice = await nextInvoice();
    await run("INSERT INTO payments (invoice_no, member_id, amount, method, date, note, received_by) VALUES (?, ?, ?, ?, ?, ?, ?)", [
      invoice,
      member.id,
      amount,
      pickMethod(b.method),
      isDate(b.date) ? b.date : todayStr(),
      String(b.note || "").trim(),
      user.name,
    ]);
    // award loyalty points: 1 point per 100 rupees paid
    const pts = Math.floor(amount / 100);
    if (pts > 0) {
      await run("INSERT INTO loyalty (member_id, points) VALUES (?, ?) ON CONFLICT(member_id) DO UPDATE SET points = points + excluded.points, updated_at = datetime('now')", [member.id, pts]);
      await run("INSERT INTO loyalty_tx (member_id, points, reason) VALUES (?, ?, ?)", [member.id, pts, `Payment ${invoice}`]);
    }
    const gm = await getGymInfo();
    if (isEmail(member.email)) {
      try {
        const r = rowsHtml([
          ["Member", member.name],
          ["Amount", `₹${amount}`],
          ["Invoice", invoice],
          ["Date", isDate(b.date) ? b.date : todayStr()],
          ["Method", pickMethod(b.method)],
          ["Received by", user.name],
          ...(String(b.note || "").trim() ? [["Note", String(b.note).trim()] as [string, string]] : []),
        ]);
        const html = emailHtml(gm, "Payment receipt", r + `<p class="note">Thank you for your payment.</p>`);
        const pdfBuf = await buildReceiptPdf({
          gym: gm,
          title: "Payment Receipt",
          invoice,
          date: isDate(b.date) ? b.date : todayStr(),
          rows: [
            ["Member", member.name],
            ...(member.member_code ? [["Member ID", member.member_code] as [string, string]] : []),
            ...(member.phone ? [["Phone", member.phone] as [string, string]] : []),
            ["Amount", `Rs. ${amount}`],
            ["Invoice", invoice],
            ["Date", isDate(b.date) ? b.date : todayStr()],
            ["Method", pickMethod(b.method)],
            ["Received by", user.name],
            ...(String(b.note || "").trim() ? [["Note", String(b.note).trim()] as [string, string]] : []),
          ],
          total: `Rs. ${amount}`,
          note: "Thank you for your payment. Keep this PDF as your receipt.",
        });
        await sendMail({ to: member.email, subject: `${gm.gym_name} payment receipt — ${invoice}`, text: `Payment receipt ${invoice}`, html, attachments: [{ filename: `payment-${invoice}.pdf`, content: pdfBuf, contentType: "application/pdf" }] });
      } catch { /* ignore */ }
    }
    await audit(user, "payment", `Recorded payment ${invoice} of ₹${amount} from ${member.name}`);
    return json({ ok: true, invoice_no: invoice }, 201);
  }
  const paymentReceiptMatch = path.match(/^\/payments\/(\d+)\/receipt\.pdf$/);
  if (paymentReceiptMatch && method === "GET") {
    const pid = Number(paymentReceiptMatch[1]);
    const pay = await one<any>(`SELECT pay.*, m.name AS member_name, m.member_code AS member_code, m.email AS member_email, m.phone AS member_phone, m.address AS member_address, m.city AS member_city, m.pincode AS member_pincode FROM payments pay JOIN members m ON m.id = pay.member_id WHERE pay.id = ?`, [pid]);
    if (!pay) return notFound();
    if (isMember && pay.member_id !== user.member_id) return forbidden();
    const gm = await getGymInfo();
    const pdfBuf = await buildReceiptPdf({
      gym: gm,
      title: "Payment Receipt",
      invoice: pay.invoice_no,
      date: pay.date,
      rows: [
        ["Member", pay.member_name],
        ...(pay.member_code ? [["Member ID", pay.member_code] as [string, string]] : []),
        ...(pay.member_phone ? [["Phone", pay.member_phone] as [string, string]] : []),
        ...(pay.member_address ? [["Address", [pay.member_address, pay.member_city, pay.member_pincode].filter(Boolean).join(", ")] as [string, string]] : []),
        ["Amount", `Rs. ${pay.amount}`],
        ["Invoice", pay.invoice_no],
        ["Date", pay.date],
        ["Method", pay.method],
        ...(pay.received_by ? [["Received by", pay.received_by] as [string, string]] : []),
        ...(pay.note ? [["Note", pay.note] as [string, string]] : []),
      ],
      total: `Rs. ${pay.amount}`,
      note: "Thank you for your payment. Keep this PDF as your receipt.",
    });
    return new Response(new Uint8Array(pdfBuf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="receipt-${pay.invoice_no}.pdf"`,
      },
    });
  }

  /* ============================= ATTENDANCE =========================== */
  if (method === "GET" && path === "/attendance") {
    const t = todayStr();
    if (isMember) {
      const records = await all<any>(
        `SELECT a.*, m.name AS member_name, m.phone AS member_phone
         FROM attendance a JOIN members m ON m.id = a.member_id
         WHERE a.member_id = ? ORDER BY a.date DESC, a.id DESC LIMIT 30`,
        [user.member_id],
      );
      const todayRows = records.filter((r) => r.date === t);
      return json({
        date: t,
        member: true,
        records,
        total: todayRows.length,
        inside: todayRows.filter((r) => !r.check_out).length,
      });
    }
    const date = isDate(url.searchParams.get("date")) ? (url.searchParams.get("date") as string) : t;
    const records = await all<any>(
      `SELECT a.*, m.name AS member_name, m.phone AS member_phone
       FROM attendance a JOIN members m ON m.id = a.member_id
       WHERE a.date = ? ORDER BY a.check_in DESC, a.id DESC`,
      [date],
    );
    return json({
      date,
      records,
      total: records.length,
      inside: records.filter((r) => !r.check_out).length,
    });
  }
  if (method === "POST" && path === "/attendance/checkin") {
    if (!caps.manage_attendance) return forbidden();
    const b = await body(req);
    const res = await checkInMember(Number(b.member_id));
    if (!res.ok) return err(res.error || "Could not check in.");
    return json({ ok: true }, 201);
  }
  if (method === "POST" && path === "/attendance/qr") {
    if (!caps.manage_attendance) return forbidden();
    const b = await body(req);
    const token = String(b.token || "").trim();
    if (!token) return err("Enter or scan a member pass code.");
    const row = await one<{ id: number }>("SELECT id FROM members WHERE qr_token = ?", [token]);
    if (!row) return err("Invalid pass code. No member matches this QR.");
    const res = await checkInMember(Number(row.id));
    if (!res.ok) return err(res.error || "Could not check in.");
    return json({ ok: true }, 201);
  }
  const checkoutMatch = path.match(/^\/attendance\/(\d+)\/checkout$/);
  if (checkoutMatch && method === "POST") {
    if (!caps.manage_attendance) return forbidden();
    const res = await run("UPDATE attendance SET check_out = ? WHERE id = ? AND check_out IS NULL", [
      nowTime(),
      Number(checkoutMatch[1]),
    ]);
    if (res.changes === 0) return err("Check-in not found, or the member is already checked out.", 404);
    return json({ ok: true });
  }

  /* =============================== TRAINING =========================== */
  if (method === "GET" && path === "/trainers") {
    return json(await all<any>("SELECT * FROM trainers ORDER BY id ASC"));
  }
  if (method === "POST" && path === "/trainers") {
    if (!caps.manage_training) return forbidden();
    const b = await body(req);
    const name = String(b.name || "").trim();
    if (!name) return err("Trainer name is required.");
    const res = await run("INSERT INTO trainers (name, phone, specialty, active) VALUES (?, ?, ?, ?)", [
      name,
      String(b.phone || "").trim(),
      String(b.specialty || "").trim(),
      b.active === false ? 0 : 1,
    ]);
    await audit(user, "trainer", `Added trainer ${name}`);
    return json({ id: res.id }, 201);
  }
  const trainerMatch = path.match(/^\/trainers\/(\d+)$/);
  if (trainerMatch) {
    if (!caps.manage_training) return forbidden();
    const id = Number(trainerMatch[1]);
    const tr = await one<any>("SELECT * FROM trainers WHERE id = ?", [id]);
    if (!tr) return notFound();
    if (method === "PUT") {
      const b = await body(req);
      await run("UPDATE trainers SET name = ?, phone = ?, specialty = ?, active = ? WHERE id = ?", [
        b.name !== undefined ? String(b.name).trim() : tr.name,
        b.phone !== undefined ? String(b.phone).trim() : tr.phone,
        b.specialty !== undefined ? String(b.specialty).trim() : tr.specialty,
        b.active !== undefined ? (b.active ? 1 : 0) : tr.active,
        id,
      ]);
      await audit(user, "trainer", `Updated trainer ${b.name || tr.name}`);
      return json({ ok: true });
    }
    if (method === "DELETE") {
      await run("DELETE FROM trainers WHERE id = ?", [id]);
      await audit(user, "trainer", `Deleted trainer ${tr.name}`);
      return json({ ok: true });
    }
  }

  if (method === "GET" && path === "/classes") {
    const t = todayStr();
    if (isMember) {
      const rows = await all<any>(
        `SELECT c.*, tr.name AS trainer_name,
           (SELECT COUNT(*) FROM bookings b WHERE b.class_id = c.id AND b.date = ?) AS booked_today,
           (SELECT COUNT(*) FROM bookings b WHERE b.class_id = c.id AND b.date = ? AND b.member_id = ?) AS my_booked
         FROM classes c LEFT JOIN trainers tr ON tr.id = c.trainer_id
         WHERE c.active = 1 ORDER BY c.day_of_week ASC, c.time ASC`,
        [t, t, user.member_id || 0],
      );
      return json(rows);
    }
    const rows = await all<any>(
      `SELECT c.*, tr.name AS trainer_name,
         (SELECT COUNT(*) FROM bookings b WHERE b.class_id = c.id AND b.date = ?) AS booked_today
       FROM classes c LEFT JOIN trainers tr ON tr.id = c.trainer_id
       ORDER BY c.day_of_week ASC, c.time ASC`,
      [t],
    );
    return json(rows);
  }
  if (method === "POST" && path === "/classes") {
    if (!caps.manage_training) return forbidden();
    const b = await body(req);
    const name = String(b.name || "").trim();
    if (!name) return err("Class name is required.");
    const day = Number(b.day_of_week);
    if (!Number.isInteger(day) || day < 0 || day > 6) return err("Select a valid day.");
    const cap = Number(b.capacity);
    if (!Number.isInteger(cap) || cap < 1) return err("Capacity must be 1 or more.");
    const res = await run("INSERT INTO classes (name, trainer_id, day_of_week, time, capacity, active) VALUES (?, ?, ?, ?, ?, ?)", [
      name,
      b.trainer_id ? Number(b.trainer_id) : null,
      day,
      String(b.time || "07:00").slice(0, 5),
      cap,
      b.active === false ? 0 : 1,
    ]);
    await audit(user, "class", `Added class ${name}`);
    return json({ id: res.id }, 201);
  }
  const classMatch = path.match(/^\/classes\/(\d+)$/);
  if (classMatch) {
    if (!caps.manage_training) return forbidden();
    const id = Number(classMatch[1]);
    const cls = await one<any>("SELECT * FROM classes WHERE id = ?", [id]);
    if (!cls) return notFound();
    if (method === "PUT") {
      const b = await body(req);
      const name = b.name !== undefined ? String(b.name).trim() : cls.name;
      if (!name) return err("Class name is required.");
      const day = b.day_of_week !== undefined ? Number(b.day_of_week) : cls.day_of_week;
      if (!Number.isInteger(day) || day < 0 || day > 6) return err("Select a valid day.");
      const cap = b.capacity !== undefined ? Number(b.capacity) : cls.capacity;
      if (!Number.isInteger(cap) || cap < 1) return err("Capacity must be 1 or more.");
      await run("UPDATE classes SET name = ?, trainer_id = ?, day_of_week = ?, time = ?, capacity = ?, active = ? WHERE id = ?", [
        name,
        b.trainer_id !== undefined ? (b.trainer_id ? Number(b.trainer_id) : null) : cls.trainer_id,
        day,
        b.time !== undefined ? String(b.time).slice(0, 5) : cls.time,
        cap,
        b.active !== undefined ? (b.active ? 1 : 0) : cls.active,
        id,
      ]);
      await audit(user, "class", `Updated class ${name}`);
      return json({ ok: true });
    }
    if (method === "DELETE") {
      await run("DELETE FROM classes WHERE id = ?", [id]);
      await audit(user, "class", `Deleted class ${cls.name}`);
      return json({ ok: true });
    }
  }
  const bookMatch = path.match(/^\/classes\/(\d+)\/book$/);
  if (bookMatch && method === "POST") {
    const classId = Number(bookMatch[1]);
    const cls = await one<any>("SELECT * FROM classes WHERE id = ?", [classId]);
    if (!cls) return notFound();
    if (!cls.active) return err("This class is not active.");
    const b = await body(req);
    let member: any;
    if (isMember) {
      if (!user.member_id) return err("Your login is not linked to a member.");
      member = await getMember(user.member_id);
      if (!member) return err("Your member record was not found.");
      if (member.eff_status !== "active") return err("Your membership is not active. Renew it to book classes.");
    } else {
      if (!caps.manage_training) return forbidden();
      member = await getMember(Number(b.member_id));
      if (!member) return err("Select a valid member.");
    }
    const date = isDate(b.date) ? b.date : todayStr();
    const booked = Number(
      (await one<{ n: number }>("SELECT COUNT(*) AS n FROM bookings WHERE class_id = ? AND date = ?", [classId, date]))?.n ?? 0,
    );
    if (booked >= Number(cls.capacity)) return err(`${cls.name} is full on ${date}.`);
    const dup = await one<{ id: number }>("SELECT id FROM bookings WHERE class_id = ? AND member_id = ? AND date = ?", [
      classId,
      member.id,
      date,
    ]);
    if (dup) return err(`${member.name} is already booked for ${cls.name} on ${date}.`);
    await run("INSERT INTO bookings (class_id, member_id, date) VALUES (?, ?, ?)", [classId, member.id, date]);
    await audit(user, "booking", `Booked ${member.name} for ${cls.name} on ${date}`);
    return json({ ok: true }, 201);
  }

  if (method === "GET" && path === "/bookings") {
    if (isMember) {
      const mine = await all<any>(
        `SELECT b.*, c.name AS class_name, c.time, c.day_of_week, tr.name AS trainer_name
         FROM bookings b JOIN classes c ON c.id = b.class_id LEFT JOIN trainers tr ON tr.id = c.trainer_id
         WHERE b.member_id = ? ORDER BY b.date DESC, b.id DESC LIMIT 30`,
        [user.member_id || 0],
      );
      return json({ date: todayStr(), bookings: mine, mine: true });
    }
    const date = isDate(url.searchParams.get("date")) ? (url.searchParams.get("date") as string) : todayStr();
    const rows = await all<any>(
      `SELECT b.*, c.name AS class_name, c.time, c.day_of_week, m.name AS member_name, m.phone AS member_phone, tr.name AS trainer_name
       FROM bookings b JOIN classes c ON c.id = b.class_id JOIN members m ON m.id = b.member_id
       LEFT JOIN trainers tr ON tr.id = c.trainer_id
       WHERE b.date = ? ORDER BY c.time ASC, b.id ASC`,
      [date],
    );
    return json({ date, bookings: rows });
  }
  const bookingDelMatch = path.match(/^\/bookings\/(\d+)$/);
  if (bookingDelMatch && method === "DELETE") {
    const row = await one<any>("SELECT * FROM bookings WHERE id = ?", [Number(bookingDelMatch[1])]);
    if (!row) return notFound();
    if (isMember) {
      if (row.member_id !== user.member_id) return forbidden();
    } else if (!caps.manage_training) return forbidden();
    await run("DELETE FROM bookings WHERE id = ?", [row.id]);
    return json({ ok: true });
  }

  if (method === "GET" && path === "/pt") {
    let rows = await all<any>(
      `SELECT pt.*, m.name AS member_name, tr.name AS trainer_name
       FROM pt_sessions pt JOIN members m ON m.id = pt.member_id LEFT JOIN trainers tr ON tr.id = pt.trainer_id
       ORDER BY pt.date DESC, pt.time DESC LIMIT 60`,
    );
    if (isMember) rows = rows.filter((r) => r.member_id === user.member_id);
    return json(rows);
  }
  if (method === "POST" && path === "/pt") {
    const b = await body(req);
    let member: any;
    let status = "scheduled";
    if (isMember) {
      if (!user.member_id) return err("Your login is not linked to a member.");
      member = await getMember(user.member_id);
      if (!member) return err("Your member record was not found.");
      status = "requested";
    } else {
      if (!caps.manage_training) return forbidden();
      member = await getMember(Number(b.member_id));
      if (!member) return err("Select a valid member.");
    }
    const trainer = b.trainer_id ? await one<any>("SELECT * FROM trainers WHERE id = ?", [Number(b.trainer_id)]) : null;
    if (b.trainer_id && !trainer) return err("Select a valid trainer.");
    const date = isDate(b.date) ? b.date : todayStr();
    const fee = isMember ? 0 : Number(b.fee);
    if (!isMember && !(fee >= 0)) return err("Fee must be 0 or more.");
    const res = await run(
      "INSERT INTO pt_sessions (member_id, trainer_id, date, time, fee, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [member.id, trainer ? trainer.id : null, date, String(b.time || "07:00").slice(0, 5), fee, status, String(b.notes || "").trim()],
    );
    await audit(user, "pt", `${isMember ? "PT request" : "Scheduled PT"} for ${member.name} on ${date}`);
    return json({ id: res.id }, 201);
  }
  const ptMatch = path.match(/^\/pt\/(\d+)$/);
  if (ptMatch && method === "PUT") {
    const id = Number(ptMatch[1]);
    const row = await one<any>("SELECT * FROM pt_sessions WHERE id = ?", [id]);
    if (!row) return notFound();
    const b = await body(req);
    if (isMember) {
      if (row.member_id !== user.member_id) return forbidden();
      if (b.status !== "cancelled") return err("You can only cancel your own request.");
      await run("UPDATE pt_sessions SET status = 'cancelled' WHERE id = ?", [id]);
      return json({ ok: true });
    }
    if (!caps.manage_training) return forbidden();
    const status = ["requested", "scheduled", "done", "cancelled"].includes(b.status) ? b.status : row.status;
    const fee = b.fee !== undefined && b.fee !== null && b.fee !== "" ? Number(b.fee) : row.fee;
    if (!(fee >= 0)) return err("Fee must be 0 or more.");
    await run("UPDATE pt_sessions SET status = ?, fee = ? WHERE id = ?", [status, fee, id]);
    await audit(user, "pt", `Marked PT session #${id} as ${status}`);
    return json({ ok: true });
  }

  /* =============================== COACHING =========================== */
  const planTypeMatch = path.match(/^\/(workouts|diets)(?:\/(generate|\d+))?$/);
  if (planTypeMatch) {
    const kind = planTypeMatch[1];
    const action = planTypeMatch[2] || "";
    const table = kind === "workouts" ? "workout_plans" : "diet_plans";
    const label = kind === "workouts" ? "Workout" : "Diet";

    if (!action && method === "GET") {
      let rows = await all<any>(
        `SELECT p.*, m.name AS member_name FROM ${table} p JOIN members m ON m.id = p.member_id ORDER BY p.id DESC LIMIT 60`,
      );
      if (isMember) rows = rows.filter((r) => r.member_id === user.member_id);
      return json(rows);
    }

    if (!action && method === "POST") {
      if (!caps.manage_coaching) return forbidden();
      const b = await body(req);
      const member = await getMember(Number(b.member_id));
      if (!member) return err("Select a valid member.");
      const goal = normalizeGoal(String(b.goal || ""));
      const content = String(b.content || "").trim();
      if (!content) return err("Plan content is empty.");
      const title = String(b.title || "").trim() || `${goalLabel(goal)} ${label} Plan`;
      const res = await run(`INSERT INTO ${table} (member_id, title, goal, content) VALUES (?, ?, ?, ?)`, [
        member.id,
        title,
        goal,
        content,
      ]);
      await audit(user, "coaching", `Created ${label.toLowerCase()} plan "${title}" for ${member.name}`);
      const row = await one<any>(`SELECT p.*, m.name AS member_name FROM ${table} p JOIN members m ON m.id = p.member_id WHERE p.id = ?`, [
        res.id,
      ]);
      return json(row, 201);
    }

    if (action === "generate" && method === "POST") {
      if (!caps.manage_coaching) return forbidden();
      const b = await body(req);
      const member = await getMember(Number(b.member_id));
      if (!member) return err("Select a valid member.");
      const goal = normalizeGoal(String(b.goal || ""));
      const notes = String(b.notes || "").trim();
      const plan = kind === "workouts" ? buildWorkout(goal, notes, member.name) : buildDiet(goal, notes, member.name);
      const res = await run(`INSERT INTO ${table} (member_id, title, goal, content) VALUES (?, ?, ?, ?)`, [
        member.id,
        plan.title,
        goal,
        plan.content,
      ]);
      await audit(user, "coaching", `Generated ${label.toLowerCase()} plan "${plan.title}" for ${member.name}`);
      const row = await one<any>(`SELECT p.*, m.name AS member_name FROM ${table} p JOIN members m ON m.id = p.member_id WHERE p.id = ?`, [
        res.id,
      ]);
      return json(row, 201);
    }

    if (action && action !== "generate" && method === "DELETE") {
      if (!caps.manage_coaching) return forbidden();
      const id = Number(action);
      const row = await one<any>(`SELECT p.*, m.name AS member_name FROM ${table} p JOIN members m ON m.id = p.member_id WHERE p.id = ?`, [
        id,
      ]);
      if (!row) return notFound();
      await run(`DELETE FROM ${table} WHERE id = ?`, [id]);
      await audit(user, "coaching", `Deleted ${label.toLowerCase()} plan "${row.title}" of ${row.member_name}`);
      return json({ ok: true });
    }
  }

  /* ================================= STORE ============================ */
  if (method === "GET" && path === "/products") {
    if (isMember) return json(await all<any>("SELECT * FROM products WHERE active = 1 ORDER BY name ASC"));
    return json(await all<any>("SELECT * FROM products ORDER BY name ASC"));
  }
  if (method === "POST" && path === "/products") {
    if (!caps.manage_store) return forbidden();
    const b = await body(req);
    const name = String(b.name || "").trim();
    if (!name) return err("Product name is required.");
    const price = Number(b.price);
    const stock = Number(b.stock);
    if (!(price >= 0)) return err("Price must be 0 or more.");
    if (!Number.isInteger(stock) || stock < 0) return err("Stock must be 0 or more.");
    const res = await run("INSERT INTO products (name, category, price, stock, active) VALUES (?, ?, ?, ?, ?)", [
      name,
      String(b.category || "").trim(),
      price,
      stock,
      b.active === false ? 0 : 1,
    ]);
    await audit(user, "store", `Added product ${name}`);
    return json({ id: res.id }, 201);
  }
  const productMatch = path.match(/^\/products\/(\d+)$/);
  if (productMatch) {
    if (!caps.manage_store) return forbidden();
    const id = Number(productMatch[1]);
    const prod = await one<any>("SELECT * FROM products WHERE id = ?", [id]);
    if (!prod) return notFound();
    if (method === "PUT") {
      const b = await body(req);
      const name = b.name !== undefined ? String(b.name).trim() : prod.name;
      if (!name) return err("Product name is required.");
      const price = b.price !== undefined ? Number(b.price) : prod.price;
      const stock = b.stock !== undefined ? Number(b.stock) : prod.stock;
      if (!(price >= 0)) return err("Price must be 0 or more.");
      if (!Number.isInteger(stock) || stock < 0) return err("Stock must be 0 or more.");
      await run("UPDATE products SET name = ?, category = ?, price = ?, stock = ?, active = ? WHERE id = ?", [
        name,
        b.category !== undefined ? String(b.category).trim() : prod.category,
        price,
        stock,
        b.active !== undefined ? (b.active ? 1 : 0) : prod.active,
        id,
      ]);
      await audit(user, "store", `Updated product ${name}`);
      return json({ ok: true });
    }
    if (method === "DELETE") {
      await run("DELETE FROM products WHERE id = ?", [id]);
      await audit(user, "store", `Deleted product ${prod.name}`);
      return json({ ok: true });
    }
  }

  if (method === "GET" && path === "/sales") {
    if (isMember) return forbidden();
    const rows = await all<any>(
      `SELECT s.*, p.name AS product_name, m.name AS member_name
       FROM sales s JOIN products p ON p.id = s.product_id LEFT JOIN members m ON m.id = s.member_id
       ORDER BY s.date DESC, s.id DESC LIMIT 80`,
    );
    return json(rows);
  }
  if (method === "POST" && path === "/sales") {
    if (!caps.manage_store) return forbidden();
    const b = await body(req);
    const prod = await one<any>("SELECT * FROM products WHERE id = ?", [Number(b.product_id)]);
    if (!prod) return err("Select a valid product.");
    const qty = Number(b.qty);
    if (!Number.isInteger(qty) || qty < 1) return err("Quantity must be 1 or more.");
    if (Number(prod.stock) < qty) return err(`Only ${prod.stock} left in stock for ${prod.name}.`);
    let member: any = null;
    if (b.member_id) {
      member = await getMember(Number(b.member_id));
      if (!member) return err("Select a valid member or leave it as walk-in.");
    }
    const total = Number(prod.price) * qty;
    await run(
      "INSERT INTO sales (product_id, member_id, qty, unit_price, total, method, date, received_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [prod.id, member ? member.id : null, qty, prod.price, total, pickMethod(b.method), isDate(b.date) ? b.date : todayStr(), user.name],
    );
    await run("UPDATE products SET stock = stock - ? WHERE id = ?", [qty, prod.id]);
    if (member && isEmail(member.email)) {
      const gm = await getGymInfo();
      try {
        const r = rowsHtml([
          ["Member", member.name],
          ["Item", prod.name],
          ["Quantity", String(qty)],
          ["Unit price", `₹${prod.price}`],
          ["Total", `₹${total}`],
          ["Date", isDate(b.date) ? b.date : todayStr()],
          ["Method", pickMethod(b.method)],
          ["Received by", user.name],
        ]);
        const html = emailHtml(gm, "Store purchase receipt", r + `<p class="note">Thank you for your purchase.</p>`);
        const pdfBuf = await buildReceiptPdf({
          gym: gm,
          title: "Store Purchase Receipt",
          invoice: `SALE`,
          date: isDate(b.date) ? b.date : todayStr(),
          rows: [
            ["Member", member.name],
            ...(member.member_code ? [["Member ID", member.member_code] as [string, string]] : []),
            ["Item", prod.name],
            ["Quantity", String(qty)],
            ["Unit price", `Rs. ${prod.price}`],
            ["Total", `Rs. ${total}`],
            ["Date", isDate(b.date) ? b.date : todayStr()],
            ["Method", pickMethod(b.method)],
            ["Received by", user.name],
          ],
          total: `Rs. ${total}`,
          note: "Thank you for your purchase. Keep this PDF as your receipt.",
        });
        await sendMail({ to: member.email, subject: `${gm.gym_name} store receipt — ${prod.name}`, text: `Store receipt ${prod.name}`, html, attachments: [{ filename: `store-${prod.name.replace(/\s+/g, "-")}.pdf`, content: pdfBuf, contentType: "application/pdf" }] });
      } catch { /* ignore */ }
    }
    await audit(user, "store", `Sold ${qty} x ${prod.name} for ₹${total}`);
    return json({ ok: true, total }, 201);
  }

  /* =============================== LEADS ============================== */
  if (method === "GET" && path === "/leads") {
    if (isMember) return forbidden();
    return json(await all<any>("SELECT * FROM leads ORDER BY id DESC"));
  }
  if (method === "POST" && path === "/leads") {
    if (!caps.manage_members) return forbidden();
    const b = await body(req);
    const name = String(b.name || "").trim();
    if (!name) return err("Name is required.");
    const status = LEAD_STATUSES.includes(b.status) ? b.status : "new";
    const res = await run(
      "INSERT INTO leads (name, phone, goal, source, status, follow_up, notes) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [
        name,
        String(b.phone || "").trim(),
        normalizeGoal(String(b.goal || "general_fitness")),
        String(b.source || "").trim(),
        status,
        isDate(b.follow_up) ? b.follow_up : "",
        String(b.notes || "").trim(),
      ],
    );
    await audit(user, "lead", `Added lead ${name}`);
    return json({ id: res.id }, 201);
  }
  const leadMatch = path.match(/^\/leads\/(\d+)$/);
  if (leadMatch) {
    if (!caps.manage_members) return forbidden();
    const id = Number(leadMatch[1]);
    const row = await one<any>("SELECT * FROM leads WHERE id = ?", [id]);
    if (!row) return notFound();
    if (method === "PUT") {
      const b = await body(req);
      const name = b.name !== undefined ? String(b.name).trim() : row.name;
      if (!name) return err("Name is required.");
      await run("UPDATE leads SET name = ?, phone = ?, goal = ?, source = ?, status = ?, follow_up = ?, notes = ? WHERE id = ?", [
        name,
        b.phone !== undefined ? String(b.phone).trim() : row.phone,
        b.goal !== undefined ? normalizeGoal(String(b.goal)) : row.goal,
        b.source !== undefined ? String(b.source).trim() : row.source,
        b.status !== undefined ? (LEAD_STATUSES.includes(b.status) ? b.status : row.status) : row.status,
        b.follow_up !== undefined ? (isDate(b.follow_up) ? b.follow_up : "") : row.follow_up,
        b.notes !== undefined ? String(b.notes).trim() : row.notes,
        id,
      ]);
      await audit(user, "lead", `Updated lead ${name}`);
      return json({ ok: true });
    }
    if (method === "DELETE") {
      await run("DELETE FROM leads WHERE id = ?", [id]);
      await audit(user, "lead", `Deleted lead ${row.name}`);
      return json({ ok: true });
    }
  }

  /* ========================== NOTIFICATIONS ========================== */
  if (method === "GET" && path === "/notifications") {
    if (isMember) return json({ items: [], count: 0 });
    const t = todayStr();
    const items: { kind: string; title: string; sub: string; href: string }[] = [];
    if (user.role !== "store") {
      const members = await memberRows();
      const expiring = members
        .filter((m) => m.eff_status === "active" && m.expiry_date <= addDays(t, 7))
        .sort((a, b) => a.expiry_date.localeCompare(b.expiry_date));
      for (const m of expiring.slice(0, 5)) {
        items.push({
          kind: "expiring",
          title: `${m.name} expires ${m.days_left <= 0 ? "today" : `in ${m.days_left} day${m.days_left === 1 ? "" : "s"}`}`,
          sub: String(m.plan_name || "No plan"),
          href: "#/members",
        });
      }
      if (expiring.length > 5) {
        items.push({ kind: "expiring", title: `+${expiring.length - 5} more memberships expiring soon`, sub: "Next 7 days", href: "#/members" });
      }
      const birthdayToday = members.filter((m) => birthdayInDays(m.dob, t) === 0);
      for (const m of birthdayToday.slice(0, 5)) {
        items.push({
          kind: "birthday",
          title: `Happy birthday to ${m.name} today`,
          sub: m.phone ? `Send wishes · ${m.phone}` : "Send wishes",
          href: "#/members",
        });
      }
      if (birthdayToday.length > 5) {
        items.push({ kind: "birthday", title: `+${birthdayToday.length - 5} more birthdays today`, sub: "Send wishes", href: "#/members" });
      }
      const expiredCount = members.filter((m) => m.eff_status === "expired").length;
      if (expiredCount) {
        items.push({
          kind: "expired",
          title: `${expiredCount} membership${expiredCount === 1 ? "" : "s"} expired`,
          sub: "Call the member to renew",
          href: "#/members",
        });
      }
      if (caps.manage_members) {
        const leads = await all<any>("SELECT * FROM leads ORDER BY id DESC");
        const open = leads.filter((l) => l.status !== "joined" && l.status !== "lost");
        const fresh = open.filter((l) => l.status === "new").length;
        if (fresh) {
          items.push({
            kind: "lead",
            title: `${fresh} new enquir${fresh === 1 ? "y" : "ies"}`,
            sub: "Call them today",
            href: "#/leads",
          });
        }
        const due = open.filter((l) => l.follow_up && l.follow_up <= t);
        for (const l of due.slice(0, 5)) {
          items.push({
            kind: "lead",
            title: `Follow up with ${l.name}`,
            sub: `${l.follow_up < t ? `Overdue since ${l.follow_up}` : "Today"}${l.phone ? ` · ${l.phone}` : ""}`,
            href: "#/leads",
          });
        }
      }
    }
    const lowStock = Number((await one<{ n: number }>("SELECT COUNT(*) AS n FROM products WHERE active = 1 AND stock <= 5"))?.n ?? 0);
    if (lowStock) {
      items.push({
        kind: "stock",
        title: `${lowStock} product${lowStock === 1 ? "" : "s"} low on stock`,
        sub: "5 units or less in the store",
        href: "#/store",
      });
    }
    if (caps.manage_payments) {
      const due = await one<{ n: number; total: number }>("SELECT COUNT(*) AS n, COALESCE(SUM(balance), 0) AS total FROM members WHERE balance > 0");
      if (Number(due?.n ?? 0) > 0) {
        items.push({
          kind: "due",
          title: `${due?.n} member${Number(due?.n) === 1 ? "" : "s"} owe ${fmtInr(Number(due?.total ?? 0))}`,
          sub: "Collect pending dues",
          href: "#/payments",
        });
      }
    }
    if (caps.manage_store || user.role === "store") {
      const orders = Number((await one<{ n: number }>("SELECT COUNT(*) AS n FROM orders WHERE status = 'pending'"))?.n ?? 0);
      if (orders > 0) {
        items.push({
          kind: "order",
          title: `${orders} store order${orders === 1 ? "" : "s"} waiting`,
          sub: "Fulfill at the counter",
          href: "#/store",
        });
      }
    }
    if (caps.manage_training) {
      const tickets = Number((await one<{ n: number }>("SELECT COUNT(*) AS n FROM equipment_tickets WHERE status = 'open'"))?.n ?? 0);
      if (tickets > 0) {
        items.push({
          kind: "ticket",
          title: `${tickets} equipment issue${tickets === 1 ? "" : "s"} open`,
          sub: "Check the maintenance tickets",
          href: "#/training",
        });
      }
    }
    return json({ items, count: items.length });
  }

  /* ============================== FEEDBACK ============================ */
  if (method === "GET" && path === "/feedback") {
    if (isMember) {
      const rows = user.member_id
        ? await all<any>("SELECT * FROM feedback WHERE member_id = ? ORDER BY id DESC LIMIT 20", [user.member_id])
        : [];
      return json({ items: rows, avg: 0, count: rows.length });
    }
    if (!caps.view_audit && !caps.manage_members) return forbidden();
    const items = await all<any>(
      `SELECT f.*, m.name AS member_name FROM feedback f JOIN members m ON m.id = f.member_id
       ORDER BY f.id DESC LIMIT 100`,
    );
    const agg = await one<{ avg: number; n: number }>("SELECT AVG(rating) AS avg, COUNT(*) AS n FROM feedback");
    return json({ items, avg: Number(agg?.avg ?? 0), count: Number(agg?.n ?? 0) });
  }

  if (method === "POST" && path === "/feedback") {
    if (!isMember || !user.member_id) return forbidden();
    const b = await body(req);
    const rating = Number(b.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return err("Choose a rating from 1 to 5 stars.");
    const comment = String(b.comment || "").trim().slice(0, 500);
    const res = await run("INSERT INTO feedback (member_id, rating, comment) VALUES (?, ?, ?)", [user.member_id, rating, comment]);
    await audit(user, "feedback", `Submitted ${rating}-star feedback`);
    return json({ id: res.id }, 201);
  }

  const feedbackMatch = path.match(/^\/feedback\/(\d+)$/);
  if (feedbackMatch && method === "DELETE") {
    if (user.role !== "owner") return forbidden();
    await run("DELETE FROM feedback WHERE id = ?", [Number(feedbackMatch[1])]);
    await audit(user, "feedback", `Deleted feedback #${feedbackMatch[1]}`);
    return json({ ok: true });
  }

  /* ============================== EXPENSES ============================ */
  if (method === "GET" && path === "/expenses") {
    if (isMember) return forbidden();
    return json(await all<any>("SELECT * FROM expenses ORDER BY date DESC, id DESC LIMIT 100"));
  }
  if (method === "POST" && path === "/expenses") {
    if (!caps.manage_payments) return forbidden();
    const b = await body(req);
    const title = String(b.title || "").trim();
    const amount = Number(b.amount);
    if (!title) return err("Expense title is required.");
    if (!(amount > 0)) return err("Amount must be more than 0.");
    const res = await run("INSERT INTO expenses (title, category, amount, method, date, note) VALUES (?, ?, ?, ?, ?, ?)", [
      title,
      String(b.category || "").trim(),
      amount,
      pickMethod(b.method),
      isDate(b.date) ? b.date : todayStr(),
      String(b.note || "").trim(),
    ]);
    await audit(user, "expense", `Added expense ${title} of ₹${amount}`);
    return json({ id: res.id }, 201);
  }
  const expenseMatch = path.match(/^\/expenses\/(\d+)$/);
  if (expenseMatch && method === "DELETE") {
    if (!caps.manage_payments) return forbidden();
    const row = await one<any>("SELECT * FROM expenses WHERE id = ?", [Number(expenseMatch[1])]);
    if (!row) return notFound();
    await run("DELETE FROM expenses WHERE id = ?", [row.id]);
    await audit(user, "expense", `Deleted expense ${row.title}`);
    return json({ ok: true });
  }

  /* ============================== EQUIPMENT =========================== */
  if (method === "GET" && path === "/equipment") {
    if (isMember) return forbidden();
    return json(await all<any>("SELECT * FROM equipment ORDER BY name ASC"));
  }
  if (method === "POST" && path === "/equipment") {
    if (!caps.manage_training) return forbidden();
    const b = await body(req);
    const name = String(b.name || "").trim();
    if (!name) return err("Equipment name is required.");
    const qty = Number(b.qty);
    if (!Number.isInteger(qty) || qty < 1) return err("Quantity must be 1 or more.");
    const condition = ["good", "needs_service", "broken"].includes(b.condition) ? b.condition : "good";
    const res = await run("INSERT INTO equipment (name, qty, condition, purchased_on, notes) VALUES (?, ?, ?, ?, ?)", [
      name,
      qty,
      condition,
      isDate(b.purchased_on) ? b.purchased_on : "",
      String(b.notes || "").trim(),
    ]);
    await audit(user, "equipment", `Added equipment ${name}`);
    return json({ id: res.id }, 201);
  }
  const equipMatch = path.match(/^\/equipment\/(\d+)$/);
  if (equipMatch) {
    if (!caps.manage_training) return forbidden();
    const id = Number(equipMatch[1]);
    const row = await one<any>("SELECT * FROM equipment WHERE id = ?", [id]);
    if (!row) return notFound();
    if (method === "PUT") {
      const b = await body(req);
      const name = b.name !== undefined ? String(b.name).trim() : row.name;
      if (!name) return err("Equipment name is required.");
      const qty = b.qty !== undefined ? Number(b.qty) : row.qty;
      if (!Number.isInteger(qty) || qty < 1) return err("Quantity must be 1 or more.");
      const condition = b.condition !== undefined ? ([ "good", "needs_service", "broken" ].includes(b.condition) ? b.condition : "good") : row.condition;
      await run("UPDATE equipment SET name = ?, qty = ?, condition = ?, purchased_on = ?, notes = ? WHERE id = ?", [
        name,
        qty,
        condition,
        b.purchased_on !== undefined ? (isDate(b.purchased_on) ? b.purchased_on : "") : row.purchased_on,
        b.notes !== undefined ? String(b.notes).trim() : row.notes,
        id,
      ]);
      await audit(user, "equipment", `Updated equipment ${name}`);
      return json({ ok: true });
    }
    if (method === "DELETE") {
      await run("DELETE FROM equipment WHERE id = ?", [id]);
      await audit(user, "equipment", `Deleted equipment ${row.name}`);
      return json({ ok: true });
    }
  }

  /* ========================== EQUIPMENT TICKETS ====================== */
  if (method === "GET" && path === "/equipment-tickets") {
    if (isMember) return forbidden();
    const rows = await all<any>(
      `SELECT t.*, e.name AS equipment_name FROM equipment_tickets t JOIN equipment e ON e.id = t.equipment_id
       ORDER BY CASE t.status WHEN 'open' THEN 0 ELSE 1 END, t.id DESC LIMIT 80`,
    );
    return json(rows);
  }
  if (method === "POST" && path === "/equipment-tickets") {
    if (!caps.manage_training && !caps.manage_members) return forbidden();
    const b = await body(req);
    const eq = await one<any>("SELECT * FROM equipment WHERE id = ?", [Number(b.equipment_id)]);
    if (!eq) return err("Select a valid equipment item.");
    const issue = String(b.issue || "").trim();
    if (!issue) return err("Describe the problem.");
    const res = await run("INSERT INTO equipment_tickets (equipment_id, issue, reported_by, status) VALUES (?, ?, ?, 'open')", [
      eq.id,
      issue,
      user.name,
    ]);
    await audit(user, "equipment", `Reported issue on ${eq.name}: ${issue.slice(0, 120)}`);
    return json({ id: res.id }, 201);
  }
  const ticketMatch = path.match(/^\/equipment-tickets\/(\d+)$/);
  if (ticketMatch) {
    if (!caps.manage_training) return forbidden();
    const id = Number(ticketMatch[1]);
    const row = await one<any>("SELECT * FROM equipment_tickets WHERE id = ?", [id]);
    if (!row) return notFound();
    if (method === "PUT") {
      const b = await body(req);
      const status = b.status === "fixed" ? "fixed" : "open";
      await run("UPDATE equipment_tickets SET status = ?, resolved_at = ? WHERE id = ?", [
        status,
        status === "fixed" ? new Date().toISOString() : null,
        id,
      ]);
      await audit(user, "equipment", `Marked equipment ticket #${id} as ${status}`);
      return json({ ok: true });
    }
    if (method === "DELETE") {
      await run("DELETE FROM equipment_tickets WHERE id = ?", [id]);
      return json({ ok: true });
    }
  }

  /* =============================== PROGRESS =========================== */
  const progMatch = path.match(/^\/members\/(\d+)\/progress$/);
  if (progMatch) {
    const memberId = Number(progMatch[1]);
    const member = await getMember(memberId);
    if (!member) return notFound();
    if (isMember && memberId !== user.member_id) return forbidden();
    if (method === "GET") {
      return json(await all<any>("SELECT * FROM progress WHERE member_id = ? ORDER BY date DESC, id DESC", [memberId]));
    }
    if (method === "POST") {
      if (!caps.manage_members && !caps.manage_coaching) return forbidden();
      const b = await body(req);
      const num = (v: any) => (v === "" || v === null || v === undefined ? null : Number(v));
      const vals = {
        weight: num(b.weight),
        body_fat: num(b.body_fat),
        chest: num(b.chest),
        waist: num(b.waist),
        arms: num(b.arms),
      };
      for (const v of Object.values(vals)) {
        if (v !== null && (!(v >= 0) || !Number.isFinite(v))) return err("Measurements must be numbers of 0 or more.");
      }
      if (Object.values(vals).every((v) => v === null) && !String(b.notes || "").trim()) {
        return err("Add at least one measurement or a note.");
      }
      const res = await run(
        "INSERT INTO progress (member_id, date, weight, body_fat, chest, waist, arms, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [
          memberId,
          isDate(b.date) ? b.date : todayStr(),
          vals.weight,
          vals.body_fat,
          vals.chest,
          vals.waist,
          vals.arms,
          String(b.notes || "").trim(),
        ],
      );
      await audit(user, "progress", `Added progress entry for ${member.name}`);
      return json({ id: res.id }, 201);
    }
  }
  const progDel = path.match(/^\/progress\/(\d+)$/);
  if (progDel && method === "DELETE") {
    if (!caps.manage_members && !caps.manage_coaching) return forbidden();
    const row = await one<any>("SELECT p.*, m.name AS member_name FROM progress p JOIN members m ON m.id = p.member_id WHERE p.id = ?", [
      Number(progDel[1]),
    ]);
    if (!row) return notFound();
    await run("DELETE FROM progress WHERE id = ?", [row.id]);
    await audit(user, "progress", `Deleted progress entry of ${row.member_name}`);
    return json({ ok: true });
  }

  /* ============================ PROGRESS PHOTOS ======================== */
  const photoListMatch = path.match(/^\/members\/(\d+)\/photos$/);
  if (photoListMatch) {
    const memberId = Number(photoListMatch[1]);
    const member = await getMember(memberId);
    if (!member) return notFound();
    if (isMember && memberId !== user.member_id) return forbidden();
    if (method === "GET") {
      return json(await all<any>("SELECT id, member_id, kind, note, taken_on, created_at, photo FROM progress_photos WHERE member_id = ? ORDER BY taken_on DESC, id DESC", [memberId]));
    }
    if (method === "POST") {
      if (!caps.manage_members && !caps.manage_coaching && !(isMember && memberId === user.member_id)) return forbidden();
      const b = await body(req);
      const photo = String(b.photo || "").trim();
      if (!photo) return err("Photo is required.");
      if (!photo.startsWith("data:image/")) return err("Invalid photo data.");
      const kind = ["before", "after", "progress"].includes(String(b.kind)) ? String(b.kind) : "progress";
      const takenOn = isDate(b.taken_on) ? b.taken_on : todayStr();
      const res = await run(
        "INSERT INTO progress_photos (member_id, photo, kind, note, taken_on) VALUES (?, ?, ?, ?, ?)",
        [memberId, photo, kind, String(b.note || "").trim(), takenOn],
      );
      await audit(user, "photo", `Added ${kind} photo for ${member.name}`);
      return json({ id: res.id }, 201);
    }
  }
  const photoDelMatch = path.match(/^\/photos\/(\d+)$/);
  if (photoDelMatch && method === "DELETE") {
    if (!caps.manage_members && !caps.manage_coaching) return forbidden();
    const row = await one<any>("SELECT ph.*, m.name AS member_name FROM progress_photos ph JOIN members m ON m.id = ph.member_id WHERE ph.id = ?", [Number(photoDelMatch[1])]);
    if (!row) return notFound();
    await run("DELETE FROM progress_photos WHERE id = ?", [row.id]);
    await audit(user, "photo", `Deleted photo of ${row.member_name}`);
    return json({ ok: true });
  }
  const photoGetMatch = path.match(/^\/photos\/(\d+)$/);
  if (photoGetMatch && method === "GET") {
    const row = await one<any>("SELECT * FROM progress_photos WHERE id = ?", [Number(photoGetMatch[1])]);
    if (!row) return notFound();
    const member = await getMember(row.member_id);
    if (!member) return notFound();
    if (isMember && row.member_id !== user.member_id) return forbidden();
    return json(row);
  }

  /* ============================== VISITORS =========================== */
  if (method === "GET" && path === "/visitors") {
    if (isMember) return forbidden();
    const date = isDate(url.searchParams.get("date")) ? (url.searchParams.get("date") as string) : "";
    const rows = date
      ? await all<any>("SELECT * FROM visitors WHERE visit_date = ? ORDER BY id DESC", [date])
      : await all<any>("SELECT * FROM visitors ORDER BY visit_date DESC, id DESC LIMIT 100");
    return json(rows);
  }
  if (method === "POST" && path === "/visitors") {
    if (!caps.manage_members) return forbidden();
    const b = await body(req);
    const name = String(b.name || "").trim();
    if (!name) return err("Visitor name is required.");
    const res = await run(
      "INSERT INTO visitors (name, phone, purpose, visit_date, in_time, status, notes) VALUES (?, ?, ?, ?, ?, 'in', ?)",
      [
        name,
        String(b.phone || "").trim(),
        String(b.purpose || "Gym visit").trim(),
        isDate(b.visit_date) ? b.visit_date : todayStr(),
        nowTime(),
        String(b.notes || "").trim(),
      ],
    );
    await audit(user, "visitor", `Logged visitor ${name}`);
    return json({ id: res.id }, 201);
  }
  const visitorMatch = path.match(/^\/visitors\/(\d+)$/);
  if (visitorMatch) {
    if (!caps.manage_members) return forbidden();
    const id = Number(visitorMatch[1]);
    const row = await one<any>("SELECT * FROM visitors WHERE id = ?", [id]);
    if (!row) return notFound();
    if (method === "PUT") {
      const b = await body(req);
      const name = b.name !== undefined ? String(b.name).trim() : row.name;
      if (!name) return err("Visitor name is required.");
      await run(
        "UPDATE visitors SET name = ?, phone = ?, purpose = ?, visit_date = ?, follow_up = ?, status = ?, notes = ?, out_time = ? WHERE id = ?",
        [
          name,
          b.phone !== undefined ? String(b.phone).trim() : row.phone,
          b.purpose !== undefined ? String(b.purpose).trim() : row.purpose,
          isDate(b.visit_date) ? b.visit_date : row.visit_date,
          b.follow_up !== undefined ? String(b.follow_up) : row.follow_up,
          b.status !== undefined ? String(b.status) : row.status,
          b.notes !== undefined ? String(b.notes).trim() : row.notes,
          b.status === "out" ? nowTime() : row.out_time,
          id,
        ],
      );
      return json({ ok: true });
    }
    if (method === "DELETE") {
      await run("DELETE FROM visitors WHERE id = ?", [id]);
      await audit(user, "visitor", `Deleted visitor ${row.name}`);
      return json({ ok: true });
    }
  }
  const visitorOut = path.match(/^\/visitors\/(\d+)\/out$/);
  if (visitorOut && method === "POST") {
    if (!caps.manage_members) return forbidden();
    await run("UPDATE visitors SET status = 'out', out_time = ? WHERE id = ?", [nowTime(), Number(visitorOut[1])]);
    return json({ ok: true });
  }

  /* ============================= CHALLENGES ========================== */
  if (method === "GET" && path === "/challenges") {
    const list = await all<any>("SELECT * FROM challenges ORDER BY active DESC, end_date ASC, id DESC");
    const entries = await all<any>(
      `SELECT ce.*, m.name AS member_name FROM challenge_entries ce JOIN members m ON m.id = ce.member_id ORDER BY ce.value DESC, ce.updated_at ASC`,
    );
    const t = todayStr();
    return json(
      list.map((c) => ({
        ...c,
        days_left: daysBetween(t, c.end_date),
        entries: entries.filter((e) => e.challenge_id === c.id),
        mine: isMember ? entries.find((e) => e.challenge_id === c.id && e.member_id === user.member_id) || null : null,
      })),
    );
  }
  if (method === "POST" && path === "/challenges") {
    if (!caps.manage_training) return forbidden();
    const b = await body(req);
    const title = String(b.title || "").trim();
    if (!title) return err("Challenge title is required.");
    const metric = String(b.metric || "Check-ins").trim() || "Check-ins";
    const target = Math.max(0, Math.round(Number(b.target) || 0));
    const start = isDate(b.start_date) ? b.start_date : todayStr();
    const end = isDate(b.end_date) ? b.end_date : addDays(start, 30);
    if (end < start) return err("End date must be on or after the start date.");
    const res = await run(
      "INSERT INTO challenges (title, metric, target, start_date, end_date, reward, active) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [title, metric, target, start, end, String(b.reward || "").trim(), b.active === false ? 0 : 1],
    );
    await audit(user, "challenge", `Created challenge "${title}"`);
    return json({ id: res.id }, 201);
  }
  const challengeMatch = path.match(/^\/challenges\/(\d+)$/);
  if (challengeMatch && (method === "PUT" || method === "DELETE")) {
    if (!caps.manage_training) return forbidden();
    const id = Number(challengeMatch[1]);
    const row = await one<any>("SELECT * FROM challenges WHERE id = ?", [id]);
    if (!row) return notFound();
    if (method === "DELETE") {
      await run("DELETE FROM challenges WHERE id = ?", [id]);
      await audit(user, "challenge", `Deleted challenge "${row.title}"`);
      return json({ ok: true });
    }
    const b = await body(req);
    const title = b.title !== undefined ? String(b.title).trim() : row.title;
    if (!title) return err("Challenge title is required.");
    const start = isDate(b.start_date) ? b.start_date : row.start_date;
    const end = isDate(b.end_date) ? b.end_date : row.end_date;
    if (end < start) return err("End date must be on or after the start date.");
    await run(
      "UPDATE challenges SET title = ?, metric = ?, target = ?, start_date = ?, end_date = ?, reward = ?, active = ? WHERE id = ?",
      [
        title,
        b.metric !== undefined ? String(b.metric).trim() || row.metric : row.metric,
        b.target !== undefined ? Math.max(0, Math.round(Number(b.target) || 0)) : row.target,
        start,
        end,
        b.reward !== undefined ? String(b.reward).trim() : row.reward,
        b.active !== undefined ? (b.active ? 1 : 0) : row.active,
        id,
      ],
    );
    await audit(user, "challenge", `Updated challenge "${title}"`);
    return json({ ok: true });
  }
  const challengeEntryMatch = path.match(/^\/challenges\/(\d+)\/entries$/);
  if (challengeEntryMatch && method === "POST") {
    const cid = Number(challengeEntryMatch[1]);
    const ch = await one<any>("SELECT * FROM challenges WHERE id = ?", [cid]);
    if (!ch) return notFound();
    const b = await body(req);
    let memberId: number;
    if (isMember) {
      if (!user.member_id) return err("Your login is not linked to a member.");
      memberId = user.member_id;
    } else {
      if (!caps.manage_training) return forbidden();
      const m = await getMember(Number(b.member_id));
      if (!m) return err("Select a valid member.");
      memberId = m.id;
    }
    const value = Math.round(Number(b.value));
    if (!(value >= 0) || !Number.isFinite(value)) return err("Progress value must be 0 or more.");
    await run(
      `INSERT INTO challenge_entries (challenge_id, member_id, value) VALUES (?, ?, ?)
       ON CONFLICT(challenge_id, member_id) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`,
      [cid, memberId, value],
    );
    await awardBadges(memberId);
    await audit(user, "challenge", `Updated challenge progress for ${ch.title}: ${value} ${ch.metric}`);
    return json({ ok: true }, 201);
  }

  /* ============================ WORKOUT LOGS ========================= */
  if (method === "GET" && path === "/workout-logs") {
    let rows = await all<any>(
      `SELECT w.*, m.name AS member_name FROM workout_logs w JOIN members m ON m.id = w.member_id ORDER BY w.date DESC, w.id DESC LIMIT 200`,
    );
    if (isMember) rows = rows.filter((r) => r.member_id === user.member_id);
    else {
      const mid = Number(url.searchParams.get("member_id") || 0);
      if (mid) rows = rows.filter((r) => r.member_id === mid);
    }
    return json(rows);
  }
  if (method === "POST" && path === "/workout-logs") {
    const b = await body(req);
    let memberId: number;
    if (isMember) {
      if (!user.member_id) return err("Your login is not linked to a member.");
      memberId = user.member_id;
    } else {
      if (!caps.manage_coaching && !caps.manage_members) return forbidden();
      const m = await getMember(Number(b.member_id));
      if (!m) return err("Select a valid member.");
      memberId = m.id;
    }
    const exercise = String(b.exercise || "").trim();
    if (!exercise) return err("Exercise name is required.");
    const sets = Math.round(Number(b.sets) || 0);
    const reps = Math.round(Number(b.reps) || 0);
    const weight = Number(b.weight) || 0;
    if (sets < 1 || sets > 50) return err("Sets must be 1 to 50.");
    if (reps < 1 || reps > 500) return err("Reps must be 1 to 500.");
    if (!(weight >= 0)) return err("Weight must be 0 or more.");
    const res = await run(
      "INSERT INTO workout_logs (member_id, date, exercise, sets, reps, weight, notes) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [memberId, isDate(b.date) ? b.date : todayStr(), exercise, sets, reps, weight, String(b.notes || "").trim()],
    );
    await audit(user, "workout", `Logged ${exercise} ${sets}x${reps} @ ${weight}kg`);
    return json({ id: res.id }, 201);
  }
  const logMatch = path.match(/^\/workout-logs\/(\d+)$/);
  if (logMatch && method === "DELETE") {
    const row = await one<any>("SELECT * FROM workout_logs WHERE id = ?", [Number(logMatch[1])]);
    if (!row) return notFound();
    if (isMember && row.member_id !== user.member_id) return forbidden();
    if (!isMember && !caps.manage_coaching && !caps.manage_members) return forbidden();
    await run("DELETE FROM workout_logs WHERE id = ?", [row.id]);
    return json({ ok: true });
  }

  /* =============================== ORDERS ============================ */
  if (method === "GET" && path === "/orders") {
    let rows = await all<any>(
      `SELECT o.*, p.name AS product_name, m.name AS member_name, m.phone AS member_phone
       FROM orders o JOIN products p ON p.id = o.product_id JOIN members m ON m.id = o.member_id
       ORDER BY o.id DESC LIMIT 100`,
    );
    if (isMember) rows = rows.filter((r) => r.member_id === user.member_id);
    return json(rows);
  }
  if (method === "POST" && path === "/orders") {
    if (!isMember) return forbidden();
    if (!user.member_id) return err("Your login is not linked to a member.");
    const b = await body(req);
    const prod = await one<any>("SELECT * FROM products WHERE id = ? AND active = 1", [Number(b.product_id)]);
    if (!prod) return err("Select a valid product.");
    const qty = Number(b.qty);
    if (!Number.isInteger(qty) || qty < 1) return err("Quantity must be 1 or more.");
    if (Number(prod.stock) < qty) return err(`Only ${prod.stock} left in stock for ${prod.name}.`);
    const total = Number(prod.price) * qty;
    const res = await run("INSERT INTO orders (member_id, product_id, qty, total, status, note) VALUES (?, ?, ?, ?, 'pending', ?)", [
      user.member_id,
      prod.id,
      qty,
      total,
      String(b.note || "").trim(),
    ]);
    await audit(user, "store", `Order request #${res.id}: ${qty} x ${prod.name}`);
    return json({ id: res.id, total }, 201);
  }
  const orderMatch = path.match(/^\/orders\/(\d+)\/(fulfill|cancel)$/);
  if (orderMatch && method === "POST") {
    const id = Number(orderMatch[1]);
    const action = orderMatch[2];
    const order = await one<any>("SELECT * FROM orders WHERE id = ?", [id]);
    if (!order) return notFound();
    if (action === "cancel") {
      if (!isMember && !caps.manage_store) return forbidden();
      if (isMember && order.member_id !== user.member_id) return forbidden();
      if (order.status !== "pending") return err("Only pending orders can be cancelled.");
      await run("UPDATE orders SET status = 'cancelled' WHERE id = ?", [id]);
      return json({ ok: true });
    }
    if (!caps.manage_store) return forbidden();
    if (order.status !== "pending") return err("This order is already closed.");
    const prod = await one<any>("SELECT * FROM products WHERE id = ?", [order.product_id]);
    if (!prod) return notFound();
    if (Number(prod.stock) < Number(order.qty)) return err(`Only ${prod.stock} left in stock for ${prod.name}.`);
    const b = await body(req);
    await run(
      "INSERT INTO sales (product_id, member_id, qty, unit_price, total, method, date, received_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [prod.id, order.member_id, order.qty, prod.price, order.total, pickMethod(b.method), todayStr(), user.name],
    );
    await run("UPDATE products SET stock = stock - ? WHERE id = ?", [order.qty, prod.id]);
    await run("UPDATE orders SET status = 'fulfilled' WHERE id = ?", [id]);
    await audit(user, "store", `Fulfilled order #${id}: ${order.qty} x ${prod.name}`);
    return json({ ok: true });
  }

  /* ============================ INSIGHTS ============================== */
  if (method === "GET" && path === "/ai/advisor") {
    if (!caps.view_insights) return forbidden();
    const t = todayStr();
    const monthKey = t.slice(0, 7);
    const prev = new Date();
    prev.setDate(1);
    prev.setMonth(prev.getMonth() - 1);
    const prevKey = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, "0")}`;
    const sum = async (sql: string, args: unknown[]) => Number((await one<{ total: number }>(sql, args))?.total ?? 0);
    const revenueNow = await sum("SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE substr(date, 1, 7) = ?", [monthKey]);
    const revenuePrev = await sum("SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE substr(date, 1, 7) = ?", [prevKey]);
    const members = await memberRows();
    const expired = members.filter((m) => m.eff_status === "expired").length;
    const expiring7 = members.filter((m) => m.eff_status === "active" && m.expiry_date <= addDays(t, 7)).length;
    const dueRow = await one<{ total: number; n: number }>(
      "SELECT COALESCE(SUM(balance), 0) AS total, COUNT(*) AS n FROM members WHERE balance > 0",
    );
    const lowStock = await all<any>("SELECT name, stock FROM products WHERE active = 1 AND stock <= 5 ORDER BY stock ASC LIMIT 5");
    const inactive = Number(
      (await one<{ n: number }>(
        `SELECT COUNT(*) AS n FROM members m
         WHERE m.status = 'active' AND m.expiry_date >= ?
           AND NOT EXISTS (SELECT 1 FROM attendance a WHERE a.member_id = m.id AND a.date >= ?)`,
        [t, addDays(t, -14)],
      ))?.n ?? 0,
    );
    const dueLeads = Number(
      (await one<{ n: number }>(
        "SELECT COUNT(*) AS n FROM leads WHERE status NOT IN ('joined','lost') AND follow_up <> '' AND follow_up <= ?",
        [t],
      ))?.n ?? 0,
    );
    const pendingOrders = Number((await one<{ n: number }>("SELECT COUNT(*) AS n FROM orders WHERE status = 'pending'"))?.n ?? 0);
    const tips: { tone: "good" | "warn" | "bad" | "info"; title: string; text: string; href: string }[] = [];
    if (Number(dueRow?.n ?? 0) > 0) {
      tips.push({
        tone: "bad",
        title: `${dueRow?.n} member${Number(dueRow?.n) === 1 ? "" : "s"} owe ${fmtInr(Number(dueRow?.total ?? 0))}`,
        text: "Collect pending balances to close the revenue gap this month.",
        href: "#/payments",
      });
    }
    if (expired > 0) {
      tips.push({
        tone: "bad",
        title: `${expired} expired membership${expired === 1 ? "" : "s"}`,
        text: "Call these members and offer a renewal plan today.",
        href: "#/members",
      });
    }
    if (expiring7 > 0) {
      tips.push({
        tone: "warn",
        title: `${expiring7} renewal${expiring7 === 1 ? "" : "s"} due within 7 days`,
        text: "Send a WhatsApp reminder before the expiry date.",
        href: "#/dashboard",
      });
    }
    if (inactive > 0) {
      tips.push({
        tone: "warn",
        title: `${inactive} active member${inactive === 1 ? "" : "s"} not seen in 14 days`,
        text: "A friendly call can bring them back before they churn.",
        href: "#/members",
      });
    }
    if (lowStock.length) {
      tips.push({
        tone: "warn",
        title: `${lowStock.length} product${lowStock.length === 1 ? "" : "s"} low on stock`,
        text: `${lowStock.map((p) => `${p.name} (${p.stock})`).join(", ")}. Restock soon so sales do not stop.`,
        href: "#/store",
      });
    }
    if (dueLeads > 0) {
      tips.push({
        tone: "info",
        title: `${dueLeads} lead follow-up${dueLeads === 1 ? "" : "s"} due`,
        text: "Call them today. New leads convert best within 48 hours.",
        href: "#/leads",
      });
    }
    if (pendingOrders > 0) {
      tips.push({
        tone: "info",
        title: `${pendingOrders} store order${pendingOrders === 1 ? "" : "s"} waiting`,
        text: "Pack and fulfill orders at the counter.",
        href: "#/store",
      });
    }
    if (revenuePrev > 0) {
      const pct = Math.round(((revenueNow - revenuePrev) / revenuePrev) * 100);
      if (pct >= 0) {
        tips.push({
          tone: "good",
          title: `Revenue is up ${pct}% vs last month`,
          text: `${fmtInr(revenueNow)} this month against ${fmtInr(revenuePrev)} last month. Keep the push going.`,
          href: "#/insights",
        });
      } else {
        tips.push({
          tone: "warn",
          title: `Revenue is down ${Math.abs(pct)}% vs last month`,
          text: `${fmtInr(revenueNow)} this month against ${fmtInr(revenuePrev)} last month. Focus on renewals and leads.`,
          href: "#/insights",
        });
      }
    }
    if (!tips.length) {
      tips.push({
        tone: "good",
        title: "Everything looks healthy",
        text: "No dues, no expiring memberships and stock is fine. Good work.",
        href: "#/dashboard",
      });
    }
    return json({ tips });
  }

  if (method === "GET" && path === "/insights") {
    if (!caps.view_insights) return forbidden();
    return json(await insightsData());
  }

  /* =========================== ANNOUNCEMENTS ========================== */
  if (method === "GET" && path === "/announcements") {
    if (caps.manage_settings) return json(await all<any>("SELECT * FROM announcements ORDER BY id DESC LIMIT 30"));
    return json(await activeAnnouncements());
  }
  if (method === "POST" && path === "/announcements") {
    if (!caps.manage_settings) return forbidden();
    const b = await body(req);
    const title = String(b.title || "").trim();
    const text = String(b.body || "").trim();
    if (!title) return err("Title is required.");
    if (!text) return err("Message is required.");
    if (b.email) {
      const cfg = await getSmtpSettings();
      if (!cfg.enabled || !cfg.host || !cfg.from_email) return err("Set up SMTP email in Settings first.");
    }
    const res = await run("INSERT INTO announcements (title, body, active) VALUES (?, ?, ?)", [title, text, b.active === false ? 0 : 1]);
    await audit(user, "announcement", `Posted announcement "${title}"`);
    let emailed = 0;
    let emailFailed = 0;
    if (b.email) {
      const g = await getGymInfo();
      const rows = await all<any>("SELECT name, email FROM members WHERE TRIM(email) <> '' AND status = 'active' ORDER BY id ASC LIMIT 200");
      for (const m of rows) {
        if (!isEmail(m.email)) continue;
        const r = await sendMail({
          to: m.email,
          subject: `${g.gym_name}: ${title}`,
          text: `Hello ${m.name}, ${text}`,
          html: emailHtml(g, title, `<p class="note">Hello ${escHtml(m.name)},</p><p class="note">${escHtml(text).replace(/\n/g, "<br/>")}</p>`),
        });
        if (r.ok) emailed += 1;
        else emailFailed += 1;
      }
      await audit(user, "email", `Emailed announcement "${title}" to ${emailed} member${emailed === 1 ? "" : "s"}${emailFailed ? ` (${emailFailed} failed)` : ""}`);
    }
    return json({ id: res.id, emailed, email_failed: emailFailed }, 201);
  }
  const annMatch = path.match(/^\/announcements\/(\d+)$/);
  if (annMatch && method === "DELETE") {
    if (!caps.manage_settings) return forbidden();
    await run("DELETE FROM announcements WHERE id = ?", [Number(annMatch[1])]);
    return json({ ok: true });
  }

  /* =============================== USERS ============================== */
  if (method === "GET" && path === "/users") {
    if (!caps.manage_settings) return forbidden();
    return json(
      await all<any>("SELECT id, username, name, email, phone, address, role, member_id, active, created_at FROM users ORDER BY id ASC"),
    );
  }
  if (method === "POST" && path === "/users") {
    if (!caps.manage_settings) return forbidden();
    const b = await body(req);
    const name = String(b.name || "").trim();
    const username = String(b.username || "").trim().toLowerCase();
    const password = String(b.password || "");
    const email = String(b.email || "").trim();
    const phone = String(b.phone || "").trim();
    const address = String(b.address || "").trim();
    const role = String(b.role || "") as Role;
    if (!name) return err("Name is required.");
    if (!/^[a-z0-9._-]{3,30}$/.test(username)) return err("Username must be 3 to 30 characters: letters, numbers, dot, dash, underscore.");
    if (password.length < 6) return err("Password must be at least 6 characters.");
    if (email && !isEmail(email)) return err("Enter a valid email address.");
    if (!ROLES.includes(role)) return err("Select a valid role.");
    if (role !== "member") {
      if (!phone) return err("Mobile number is required.");
      if (!address) return err("Address is required.");
    }
    let memberId: number | null = null;
    if (role === "member") {
      const m = await getMember(Number(b.member_id));
      if (!m) return err("Select the member this login belongs to.");
      memberId = m.id;
    }
    const exists = await one<{ id: number }>("SELECT id FROM users WHERE lower(username) = ?", [username]);
    if (exists) return err("That username is already used.");
    const res = await run("INSERT INTO users (username, password_hash, name, email, phone, address, role, member_id, active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)", [
      username,
      hashPassword(password),
      name,
      email,
      phone,
      address,
      role,
      memberId,
    ]);
    await audit(user, "user", `Created ${role} account "${username}"`);
    return json({ id: res.id }, 201);
  }
  const userMatch = path.match(/^\/users\/(\d+)$/);
  if (userMatch) {
    if (!caps.manage_settings) return forbidden();
    const id = Number(userMatch[1]);
    const row = await one<any>("SELECT * FROM users WHERE id = ?", [id]);
    if (!row) return notFound();
    if (method === "PUT") {
      const b = await body(req);
      const name = b.name !== undefined ? String(b.name).trim() : row.name;
      const username = b.username !== undefined ? String(b.username).trim().toLowerCase() : row.username;
      const email = b.email !== undefined ? String(b.email).trim() : (row.email || "");
      const phone = b.phone !== undefined ? String(b.phone).trim() : (row.phone || "");
      const address = b.address !== undefined ? String(b.address).trim() : (row.address || "");
      const role = b.role !== undefined ? String(b.role) : row.role;
      const active = b.active !== undefined ? (b.active ? 1 : 0) : row.active;
      if (!name) return err("Name is required.");
      if (!/^[a-z0-9._-]{3,30}$/.test(username)) return err("Username must be 3 to 30 characters: letters, numbers, dot, dash, underscore.");
      if (email && !isEmail(email)) return err("Enter a valid email address.");
      if (!ROLES.includes(role as Role)) return err("Select a valid role.");
      if (role !== "member") {
        if (!phone) return err("Mobile number is required.");
        if (!address) return err("Address is required.");
      }
      const dup = await one<{ id: number }>("SELECT id FROM users WHERE lower(username) = ? AND id <> ?", [username, id]);
      if (dup) return err("That username is already used.");
      if (id === user.id && (role !== user.role || !active)) return err("You cannot change your own role or disable yourself.");
      let memberId = row.member_id;
      if (role === "member") {
        if (b.member_id !== undefined) {
          const m = await getMember(Number(b.member_id));
          if (!m) return err("Select the member this login belongs to.");
          memberId = m.id;
        }
        if (!memberId) return err("Select the member this login belongs to.");
      } else {
        memberId = null;
      }
      let passwordHash = row.password_hash;
      if (b.password) {
        if (String(b.password).length < 6) return err("Password must be at least 6 characters.");
        passwordHash = hashPassword(String(b.password));
      }
      await run("UPDATE users SET name = ?, username = ?, email = ?, phone = ?, address = ?, role = ?, member_id = ?, active = ?, password_hash = ? WHERE id = ?", [
        name,
        username,
        email,
        phone,
        address,
        role,
        memberId,
        active,
        passwordHash,
        id,
      ]);
      await audit(user, "user", `Updated account "${username}"`);
      return json({ ok: true });
    }
    if (method === "DELETE") {
      if (id === user.id) return err("You cannot delete your own account.");
      if (row.role === "owner") {
        const owners = Number((await one<{ n: number }>("SELECT COUNT(*) AS n FROM users WHERE role = 'owner' AND active = 1"))?.n ?? 0);
        if (owners <= 1) return err("Keep at least one owner account.");
      }
      await run("DELETE FROM users WHERE id = ?", [id]);
      await audit(user, "user", `Deleted account "${row.username}"`);
      return json({ ok: true });
    }
  }

  /* ============================== SETTINGS ============================ */
  if (method === "GET" && path === "/settings") {
    if (!caps.manage_settings) return forbidden();
    return json(await getGymInfo());
  }
  if (method === "PUT" && path === "/settings") {
    if (!caps.manage_settings) return forbidden();
    const b = await body(req);
    const gymName = String(b.gym_name || "").trim();
    if (!gymName) return err("Gym name is required.");
    const entries: [string, string][] = [
      ["gym_name", gymName],
      ["tagline", String(b.tagline || "").trim()],
      ["address", String(b.address || "").trim()],
      ["phone", String(b.phone || "").trim()],
      ["email", String(b.email || "").trim()],
      ["upi_id", String(b.upi_id || "").trim()],
    ];
    for (const [k, v] of entries) {
      await run("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", [k, v]);
    }
    await audit(user, "settings", "Updated gym profile");
    return json(await getGymInfo());
  }
  if (method === "GET" && path === "/audit") {
    if (!caps.view_audit) return forbidden();
    return json(await all<any>("SELECT * FROM audit_log ORDER BY id DESC LIMIT 40"));
  }

  /* ================================ EMAIL ============================= */
  if (method === "GET" && path === "/smtp") {
    if (!caps.manage_settings) return forbidden();
    return json(toPublicSmtp(await getSmtpSettings()));
  }
  if (method === "PUT" && path === "/smtp") {
    if (!caps.manage_settings) return forbidden();
    const b = await body(req);
    const current = await getSmtpSettings();
    const host = b.host !== undefined ? String(b.host).trim() : current.host;
    const port = b.port !== undefined ? Number(b.port) : current.port;
    const secure = b.secure !== undefined ? !!b.secure : current.secure;
    const smtpUser = b.user !== undefined ? String(b.user).trim() : current.user;
    const pass = b.pass !== undefined && String(b.pass) !== "" ? String(b.pass) : current.pass;
    const fromName = b.from_name !== undefined ? String(b.from_name).trim() : current.from_name;
    const fromEmail = b.from_email !== undefined ? String(b.from_email).trim() : current.from_email;
    const enabled = b.enabled !== undefined ? !!b.enabled : current.enabled;
    if (!Number.isInteger(port) || port < 1 || port > 65535) return err("Port must be a whole number from 1 to 65535.");
    if (fromEmail && !isEmail(fromEmail)) return err("Enter a valid From email address.");
    if (enabled && !host) return err("SMTP host is required to turn on email.");
    if (enabled && !fromEmail) return err("From email is required to turn on email.");
    if (enabled && smtpUser && !pass) return err("SMTP password is required when a username is set.");
    const saved = await saveSmtpSettings({
      host,
      port,
      secure,
      user: smtpUser,
      pass,
      from_name: fromName,
      from_email: fromEmail,
      enabled,
    });
    await audit(user, "email", enabled ? "Updated SMTP settings (email on)" : "Updated SMTP settings (email off)");
    return json(saved);
  }
  if (method === "POST" && path === "/smtp/test") {
    if (!caps.manage_settings) return forbidden();
    const b = await body(req);
    const g = await getGymInfo();
    const r = await sendMail({
      to: String(b.to || "").trim(),
      subject: `Test email from ${g.gym_name || "ABF Gym"}`,
      text: `This is a test email from ${g.gym_name || "your gym"} management app.\n\nIf you can read this, SMTP settings work.\n\nSent at ${new Date().toLocaleString("en-IN")}`,
    });
    if (!r.ok) return err(r.error || "Could not send the test email.", 400);
    await audit(user, "email", `Sent a test email to ${String(b.to || "").trim()}`);
    return json({ ok: true });
  }
  if (method === "GET" && path === "/email-log") {
    if (!caps.manage_settings) return forbidden();
    return json(await all<any>("SELECT * FROM email_log ORDER BY id DESC LIMIT 20"));
  }
  if (method === "POST" && path === "/email/send") {
    if (isMember || (!caps.manage_members && !caps.manage_payments && !caps.manage_training)) return forbidden();
    const b = await body(req);
    const to = String(b.to || "").trim();
    const r = await sendMail({ to, subject: String(b.subject || "").trim(), text: String(b.text || "").trim() });
    if (!r.ok) return err(r.error || "Could not send the email.", 400);
    await audit(user, "email", `Sent email "${String(b.subject || "").trim()}" to ${to}`);
    return json({ ok: true }, 201);
  }

  /* =============================== UPI QR ============================= */
  if (method === "GET" && path === "/upi/qr") {
    const g = await getGymInfo();
    if (!g.upi_id) return err("Set a UPI ID in Settings first.");
    const amount = Number(url.searchParams.get("amount"));
    if (!(amount > 0)) return err("Enter a valid amount.");
    const note = String(url.searchParams.get("note") || "").trim().slice(0, 60);
    const member = String(url.searchParams.get("member") || "").trim().slice(0, 40);
    const tn = note || (member ? `Payment from ${member}` : "Gym payment");
    const upiUrl = `upi://pay?pa=${encodeURIComponent(g.upi_id)}&pn=${encodeURIComponent(g.gym_name || "Gym")}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(tn)}`;
    const qr = await QRCode.toDataURL(upiUrl, { width: 260, margin: 1 });
    return json({ qr, upiUrl, upi_id: g.upi_id, amount, gym_name: g.gym_name });
  }

  /* ============================ REMINDERS ============================== */
  if (method === "POST" && path === "/reminders/send") {
    if (!caps.manage_members) return forbidden();
    const b = await body(req);
    const days = Math.max(1, Math.min(60, Number(b.days) || 7));
    const cutoff = addDays(todayStr(), days);
    const members = await memberRows();
    const targets = members.filter((m) => m.eff_status !== "inactive" && m.expiry_date >= todayStr() && m.expiry_date <= cutoff);
    const gm = await getGymInfo();
    let sent = 0;
    const failed: string[] = [];
    for (const m of targets) {
      if (!isEmail(m.email)) continue;
      const daysLeft = daysBetween(todayStr(), m.expiry_date);
      const html = emailHtml(gm, "Membership renewal reminder", rowsHtml([
        ["Member", m.name],
        ["Plan", m.plan_name || ""],
        ["Expiry date", m.expiry_date],
        ["Days left", String(daysLeft)],
      ]) + `<p class="note">Your membership expires in ${daysLeft} day${daysLeft === 1 ? "" : "s"}. Renew now to keep access. Visit the front desk or reply to this email.</p>`);
      const r = await sendMail({ to: m.email, subject: `${gm.gym_name} membership renewal reminder`, text: `Your membership expires on ${m.expiry_date}.`, html });
      if (r.ok) sent += 1; else failed.push(m.name);
    }
    await audit(user, "reminder", `Sent ${sent} renewal reminder(s) for next ${days} days`);
    return json({ sent, failed, total: targets.length });
  }
  if (method === "GET" && path === "/cron/reminders") {
    const secret = url.searchParams.get("secret") || "";
    const auth = req.headers.get("authorization") || "";
    const ok = !!process.env.CRON_SECRET && (secret === process.env.CRON_SECRET || auth === `Bearer ${process.env.CRON_SECRET}`);
    if (!ok) return err("Forbidden.", 403);
    const cutoff = addDays(todayStr(), 7);
    const members = await memberRows();
    const targets = members.filter((m) => m.eff_status !== "inactive" && m.expiry_date >= todayStr() && m.expiry_date <= cutoff);
    const gm = await getGymInfo();
    let sent = 0;
    for (const m of targets) {
      if (!isEmail(m.email)) continue;
      const daysLeft = daysBetween(todayStr(), m.expiry_date);
      const html = emailHtml(gm, "Membership renewal reminder", rowsHtml([
        ["Member", m.name],
        ["Plan", m.plan_name || ""],
        ["Expiry date", m.expiry_date],
        ["Days left", String(daysLeft)],
      ]) + `<p class="note">Your membership expires in ${daysLeft} day${daysLeft === 1 ? "" : "s"}. Renew now to keep access.</p>`);
      const r = await sendMail({ to: m.email, subject: `${gm.gym_name} membership renewal reminder`, text: `Your membership expires on ${m.expiry_date}.`, html });
      if (r.ok) sent += 1;
    }
    return json({ sent, total: targets.length });
  }

  /* ============================ BIRTHDAYS ============================== */
  if (method === "POST" && path === "/birthdays/send") {
    if (!caps.manage_members) return forbidden();
    const members = await memberRows();
    const targets = members.filter((m) => birthdayInDays(m.dob, todayStr()) === 0);
    const gm = await getGymInfo();
    let sent = 0;
    for (const m of targets) {
      if (!isEmail(m.email)) continue;
      const html = emailHtml(gm, "Happy Birthday", rowsHtml([
        ["Member", m.name],
        ["Plan", m.plan_name || ""],
      ]) + `<p class="note">Wishing you a very happy birthday from ${escHtml(gm.gym_name)}. Enjoy your special day and keep training strong!</p>`);
      const r = await sendMail({ to: m.email, subject: `Happy Birthday, ${m.name}!`, text: `Happy birthday ${m.name}!`, html });
      if (r.ok) sent += 1;
    }
    await audit(user, "birthday", `Sent ${sent} birthday wish(es)`);
    return json({ sent, total: targets.length });
  }
  if (method === "GET" && path === "/cron/birthdays") {
    const auth = req.headers.get("authorization") || "";
    const secret = url.searchParams.get("secret") || "";
    const ok = !!process.env.CRON_SECRET && (secret === process.env.CRON_SECRET || auth === `Bearer ${process.env.CRON_SECRET}`);
    if (!ok) return err("Forbidden.", 403);
    const members = await memberRows();
    const targets = members.filter((m) => birthdayInDays(m.dob, todayStr()) === 0);
    const gm = await getGymInfo();
    let sent = 0;
    for (const m of targets) {
      if (!isEmail(m.email)) continue;
      const html = emailHtml(gm, "Happy Birthday", rowsHtml([
        ["Member", m.name],
        ["Plan", m.plan_name || ""],
      ]) + `<p class="note">Wishing you a very happy birthday from ${escHtml(gm.gym_name)}. Enjoy your special day and keep training strong!</p>`);
      const r = await sendMail({ to: m.email, subject: `Happy Birthday, ${m.name}!`, text: `Happy birthday ${m.name}!`, html });
      if (r.ok) sent += 1;
    }
    return json({ sent, total: targets.length });
  }

  /* ============================ FAMILY GROUPS ========================== */
  if (method === "GET" && path === "/families") {
    if (!caps.manage_members) return forbidden();
    const rows = await all<any>("SELECT fg.*, m.name AS head_name FROM family_groups fg LEFT JOIN members m ON m.id = fg.head_member_id ORDER BY fg.id DESC");
    return json(rows);
  }
  if (method === "POST" && path === "/families") {
    if (!caps.manage_members) return forbidden();
    const b = await body(req);
    const name = String(b.name || "").trim();
    if (!name) return err("Name is required.");
    const head = b.head_member_id ? Number(b.head_member_id) : null;
    const disc = Number(b.discount_percent || 0);
    const res = await run("INSERT INTO family_groups (name, head_member_id, discount_percent) VALUES (?, ?, ?)", [name, head, disc]);
    await audit(user, "family", `Created family group ${name}`);
    return json(await one<any>("SELECT * FROM family_groups WHERE id = ?", [res.id]), 201);
  }
  const familyMatch = path.match(/^\/families\/(\d+)$/);
  if (familyMatch) {
    const fid = Number(familyMatch[1]);
    const fg = await one<any>("SELECT * FROM family_groups WHERE id = ?", [fid]);
    if (!fg) return notFound();
    if (method === "PUT") {
      if (!caps.manage_members) return forbidden();
      const b = await body(req);
      const name = b.name !== undefined ? String(b.name).trim() : fg.name;
      if (!name) return err("Name is required.");
      const head = b.head_member_id !== undefined ? (b.head_member_id ? Number(b.head_member_id) : null) : fg.head_member_id;
      const disc = b.discount_percent !== undefined ? Number(b.discount_percent) : fg.discount_percent;
      await run("UPDATE family_groups SET name = ?, head_member_id = ?, discount_percent = ? WHERE id = ?", [name, head, disc, fid]);
      await audit(user, "family", `Updated family group ${name}`);
      return json(await one<any>("SELECT * FROM family_groups WHERE id = ?", [fid]));
    }
    if (method === "DELETE") {
      if (!caps.manage_members) return forbidden();
      await run("UPDATE members SET family_group_id = NULL WHERE family_group_id = ?", [fid]);
      await run("DELETE FROM family_groups WHERE id = ?", [fid]);
      await audit(user, "family", `Deleted family group ${fg.name}`);
      return json({ ok: true });
    }
  }

  /* =============================== LOYALTY ============================= */
  const loyaltyMatch = path.match(/^\/members\/(\d+)\/loyalty$/);
  if (loyaltyMatch && method === "GET") {
    const mid = Number(loyaltyMatch[1]);
    const member = await getMember(mid);
    if (!member) return notFound();
    if (isMember && member.id !== user.member_id) return forbidden();
    const bal = await one<any>("SELECT COALESCE(points, 0) AS points FROM loyalty WHERE member_id = ?", [mid]);
    const txs = await all<any>("SELECT * FROM loyalty_tx WHERE member_id = ? ORDER BY id DESC LIMIT 50", [mid]);
    return json({ member_id: mid, points: Number(bal?.points || 0), transactions: txs });
  }
  if (method === "POST" && path === "/loyalty/award") {
    if (!caps.manage_payments) return forbidden();
    const b = await body(req);
    const member = await getMember(Number(b.member_id));
    if (!member) return err("Select a valid member.");
    const pts = Number(b.points);
    if (!(pts > 0)) return err("Points must be more than 0.");
    await run("INSERT INTO loyalty (member_id, points) VALUES (?, ?) ON CONFLICT(member_id) DO UPDATE SET points = points + excluded.points, updated_at = datetime('now')", [member.id, pts]);
    await run("INSERT INTO loyalty_tx (member_id, points, reason) VALUES (?, ?, ?)", [member.id, pts, String(b.reason || "Manual award").trim()]);
    await audit(user, "loyalty", `Awarded ${pts} points to ${member.name}`);
    return json({ ok: true, points: pts });
  }
  if (method === "POST" && path === "/loyalty/redeem") {
    if (!caps.manage_payments) return forbidden();
    const b = await body(req);
    const member = await getMember(Number(b.member_id));
    if (!member) return err("Select a valid member.");
    const pts = Number(b.points);
    if (!(pts > 0)) return err("Points must be more than 0.");
    const bal = await one<any>("SELECT COALESCE(points, 0) AS points FROM loyalty WHERE member_id = ?", [member.id]);
    const current = Number(bal?.points || 0);
    if (pts > current) return err("Not enough points.");
    await run("UPDATE loyalty SET points = points - ?, updated_at = datetime('now') WHERE member_id = ?", [pts, member.id]);
    await run("INSERT INTO loyalty_tx (member_id, points, reason) VALUES (?, ?, ?)", [member.id, -pts, String(b.reason || "Redeemed").trim()]);
    await audit(user, "loyalty", `Redeemed ${pts} points from ${member.name}`);
    return json({ ok: true, points: pts });
  }

  /* =============================== BADGES ============================== */
  if (method === "GET" && path === "/badges") {
    const rows = await all<any>("SELECT * FROM badges ORDER BY id ASC");
    return json(rows);
  }
  const memberBadgesMatch = path.match(/^\/members\/(\d+)\/badges$/);
  if (memberBadgesMatch && method === "GET") {
    const mid = Number(memberBadgesMatch[1]);
    const member = await getMember(mid);
    if (!member) return notFound();
    if (isMember && member.id !== user.member_id) return forbidden();
    await awardBadges(mid);
    const rows = await all<any>("SELECT b.*, mb.awarded_on FROM member_badges mb JOIN badges b ON b.id = mb.badge_id WHERE mb.member_id = ? ORDER BY mb.awarded_on DESC", [mid]);
    return json(rows);
  }
  const awardBadgeMatch = path.match(/^\/members\/(\d+)\/badges$/);
  if (awardBadgeMatch && method === "POST") {
    if (!caps.manage_members) return forbidden();
    const mid = Number(awardBadgeMatch[1]);
    const member = await getMember(mid);
    if (!member) return notFound();
    const b = await body(req);
    const badge = await one<any>("SELECT * FROM badges WHERE code = ? OR id = ?", [String(b.code || ""), Number(b.badge_id || 0)]);
    if (!badge) return err("Badge not found.");
    await run("INSERT OR IGNORE INTO member_badges (member_id, badge_id) VALUES (?, ?)", [mid, badge.id]);
    await audit(user, "badge", `Awarded ${badge.name} to ${member.name}`);
    return json({ ok: true });
  }

  /* =============================== WAIVERS ============================= */
  const waiverMatch = path.match(/^\/members\/(\d+)\/waiver$/);
  if (waiverMatch && method === "GET") {
    const mid = Number(waiverMatch[1]);
    const member = await getMember(mid);
    if (!member) return notFound();
    if (isMember && member.id !== user.member_id) return forbidden();
    const row = await one<any>("SELECT * FROM waivers WHERE member_id = ? ORDER BY id DESC LIMIT 1", [mid]);
    return json(row || null);
  }
  if (waiverMatch && method === "POST") {
    if (!caps.manage_members && !isMember) return forbidden();
    const mid = Number(waiverMatch[1]);
    const member = await getMember(mid);
    if (!member) return notFound();
    if (isMember && member.id !== user.member_id) return forbidden();
    const b = await body(req);
    const answers = b.answers && typeof b.answers === "object" ? b.answers : {};
    const highRiskKeys = ["heart_condition", "chest_pain_activity", "dizziness_fainting", "bone_joint_problem", "hypertension_meds"];
    const flags = Object.keys(answers).filter((k) => answers[k] === true);
    const high_risk = flags.some((f) => highRiskKeys.includes(f)) ? 1 : 0;
    const signature = b.signature ? String(b.signature) : null;
    await run("DELETE FROM waivers WHERE member_id = ?", [mid]);
    await run(
      "INSERT INTO waivers (member_id, answers, risk_flags, high_risk, signature, signed_by) VALUES (?, ?, ?, ?, ?, ?)",
      [mid, JSON.stringify(answers), flags.join(","), high_risk, signature, user?.name || "staff"],
    );
    await audit(user, "waiver", `PAR-Q signed for ${member.name}${high_risk ? " (HIGH RISK)" : ""}`);
    return json({ ok: true, high_risk });
  }
  if (method === "GET" && path === "/waivers/high-risk") {
    if (!caps.view_insights && !caps.manage_members) return forbidden();
    const rows = await all<any>(
      `SELECT w.*, m.name AS member_name, m.phone AS member_phone, m.plan_name
       FROM waivers w JOIN members m ON m.id = w.member_id
       WHERE w.high_risk = 1 AND w.id IN (SELECT MAX(id) FROM waivers GROUP BY member_id)
       ORDER BY w.signed_at DESC`,
    );
    return json(rows);
  }

  /* =============================== AI COACH ============================ */
  if (method === "POST" && path === "/ai/coach") {
    if (!caps.manage_training && !caps.manage_members) return forbidden();
    const b = await body(req);
    const memberId = Number(b.member_id);
    const member = await getMember(memberId);
    if (!member) return err("Member not found.");
    const goal = String(b.goal || "general_fitness").trim();
    const level = String(b.level || "beginner").trim();
    const apiKey = process.env.FREEMODEL_API_KEY;
    if (!apiKey) return err("AI key is not configured on the server.");
    const model = process.env.FREEMODEL_MODEL || "gpt-6-luna";
    const prompt = `You are a certified fitness coach. Create a concise 4-week workout plan and a simple diet guideline for ${member.name}. Goal: ${goal}. Level: ${level}. Include warm-up, 3 training days per week, rest days, and basic nutrition tips. Keep it under 900 words. Use bullet points.`;
    let resp;
    try {
      resp = await fetch("https://freemodel.in/v1/chat/completions", {
        method: "POST",
        headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content: prompt }],
          max_tokens: 900,
          temperature: 0.7,
        }),
      });
    } catch (e) {
      return err("AI request failed.");
    }
    if (!resp.ok) {
      const txt = await resp.text().catch(() => "");
      return err(`AI request failed (${resp.status}). ${txt.slice(0, 120)}`);
    }
    const data = await resp.json();
    const content = String(data?.choices?.[0]?.message?.content || "").trim();
    if (!content) return err("AI returned an empty response.");
    await run("INSERT INTO workout_plans (member_id, title, goal, content) VALUES (?, ?, ?, ?)", [
      memberId,
      `AI Coach Plan (${goal})`,
      goal,
      content,
    ]);
    await audit(user, "ai", `Generated AI coach plan for ${member.name}`);
    return json({ ok: true, content });
  }

  /* =============================== AI INSIGHTS ========================= */
  if (method === "POST" && path === "/ai/insights") {
    if (!caps.view_insights) return forbidden();
    const apiKey = process.env.FREEMODEL_API_KEY;
    if (!apiKey) return err("AI key is not configured on the server.");
    const model = process.env.FREEMODEL_MODEL || "gpt-6-luna";
    const d = await (async () => {
      // reuse dashboard data
      const t = todayStr();
      const allMembers = await memberRows();
      const active = allMembers.filter((m) => m.eff_status === "active").length;
      const expired = allMembers.filter((m) => m.eff_status === "expired").length;
      const revenueThisMonth = Number((await one<{ total: number }>("SELECT COALESCE(SUM(amount),0) AS total FROM payments WHERE substr(date,1,7)=?", [t.slice(0,7)]))?.total ?? 0);
      const checkinsToday = Number((await one<{ n: number }>("SELECT COUNT(*) AS n FROM attendance WHERE date=?", [t]))?.n ?? 0);
      const dues = Number((await one<{ total: number }>("SELECT COALESCE(SUM(balance),0) AS total FROM members WHERE balance>0"))?.total ?? 0);
      return { totalMembers: allMembers.length, active, expired, revenueThisMonth, checkinsToday, dues };
    })();
    const prompt = `You are a gym business advisor. Given this gym data: total members ${d.totalMembers}, active ${d.active}, expired ${d.expired}, revenue this month ${d.revenueThisMonth}, check-ins today ${d.checkinsToday}, pending dues ${d.dues}. Give 5 short, actionable insights to grow revenue and retention. Use bullet points. No fluff.`;
    let resp;
    try {
      resp = await fetch("https://freemodel.in/v1/chat/completions", {
        method: "POST",
        headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model, messages: [{ role: "user", content: prompt }], max_tokens: 500, temperature: 0.6 }),
      });
    } catch (e) {
      return err("AI request failed.");
    }
    if (!resp.ok) return err(`AI request failed (${resp.status}).`);
    const data = await resp.json();
    const content = String(data?.choices?.[0]?.message?.content || "").trim();
    if (!content) return err("AI returned an empty response.");
    return json({ content });
  }

  /* =============================== AI REMINDER ========================= */
  const aiReminderMatch = path.match(/^\/ai\/reminder\/(\d+)$/);
  if (aiReminderMatch && method === "POST") {
    if (!caps.manage_members) return forbidden();
    const memberId = Number(aiReminderMatch[1]);
    const member = await getMember(memberId);
    if (!member) return notFound();
    const apiKey = process.env.FREEMODEL_API_KEY;
    if (!apiKey) return err("AI key is not configured on the server.");
    const model = process.env.FREEMODEL_MODEL || "gpt-6-luna";
    const prompt = `Write a friendly WhatsApp renewal reminder message for a gym member named ${member.name}. Plan: ${member.plan_name || "membership"}. Expiry: ${member.expiry_date}. Keep it under 60 words, warm, and include a call to action to renew. No emojis overload.`;
    let resp;
    try {
      resp = await fetch("https://freemodel.in/v1/chat/completions", {
        method: "POST",
        headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model, messages: [{ role: "user", content: prompt }], max_tokens: 120, temperature: 0.7 }),
      });
    } catch (e) {
      return err("AI request failed.");
    }
    if (!resp.ok) return err(`AI request failed (${resp.status}).`);
    const data = await resp.json();
    const content = String(data?.choices?.[0]?.message?.content || "").trim();
    if (!content) return err("AI returned an empty response.");
    return json({ content });
  }

  return notFound();
}

function escHtml(s: unknown): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
function emailHtml(gym: any, title: string, rowsHtml: string): string {
  const name = escHtml(gym?.gym_name || "Gym");
  const addr = escHtml(gym?.address || "");
  const phone = gym?.phone ? escHtml(gym.phone) : "";
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>
  body{margin:0;padding:0;background:radial-gradient(1200px 600px at 50% -20%,rgba(229,9,20,.18),transparent 60%),#070709;font-family:Arial,Helvetica,sans-serif;color:#f3f3f6;}
  .wrap{max-width:600px;margin:0 auto;padding:28px 16px;}
  .card{background:#111116;border:1px solid #1e1e26;border-radius:18px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.6),0 0 0 1px rgba(229,9,20,.15);}
  .head{position:relative;background:linear-gradient(135deg,#ff2d3d 0%,#e50914 45%,#7e060d 100%);color:#fff;padding:30px 30px 26px;overflow:hidden;}
  .head::after{content:"";position:absolute;right:-40px;top:-40px;width:160px;height:160px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.18),transparent 70%);}
  .head h1{margin:0;font-size:22px;font-weight:900;letter-spacing:.04em;text-transform:uppercase;text-shadow:0 2px 12px rgba(0,0,0,.35);}
  .head p{margin:8px 0 0;opacity:.95;font-size:13px;font-weight:600;letter-spacing:.02em;}
  .body{padding:26px 30px;background:#111116;}
  .section{margin-bottom:6px;}
  .row{display:flex;justify-content:space-between;align-items:center;padding:11px 0;border-bottom:1px solid #1e1e26;font-size:14px;gap:16px;}
  .row:last-child{border-bottom:none;}
  .label{color:#8e8e9a;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;}
  .val{font-weight:700;color:#fff;font-size:14px;text-align:right;word-break:break-word;}
  .note{margin-top:18px;font-size:13px;color:#a1a1ad;line-height:1.6;padding:14px 16px;background:rgba(229,9,20,.06);border:1px solid rgba(229,9,20,.22);border-radius:10px;}
  .foot{padding:18px 30px;background:#0b0b0f;color:#5f5f6c;font-size:11.5px;line-height:1.6;border-top:1px solid #1e1e26;}
  .foot strong{color:#8e8e9a;}
  .badge{display:inline-block;margin-top:10px;padding:4px 10px;border-radius:999px;background:rgba(229,9,20,.12);border:1px solid rgba(229,9,20,.35);color:#ff6b73;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;}
  </style></head><body><div class="wrap"><div class="card">
  <div class="head"><h1>${name}</h1><p>${escHtml(title)}</p></div>
  <div class="body"><div class="section">${rowsHtml}</div></div>
  <div class="foot">${addr}${phone ? " · " + phone : ""}<br/><strong>Automated message.</strong> Please do not reply. Keep the attached PDF as your receipt.</div>
  </div></div></body></html>`;
}
function rowsHtml(pairs: [string, string][]): string {
  return pairs.map(([k, v]) => `<div class="row"><span class="label">${escHtml(k)}</span><span class="val">${escHtml(v)}</span></div>`).join("");
}

export async function handle(req: NextRequest): Promise<Response> {
  try {
    return await handleInner(req);
  } catch (e: any) {
    console.error("[api]", e);
    return err(e?.message || "Server error.", 500);
  }
}
