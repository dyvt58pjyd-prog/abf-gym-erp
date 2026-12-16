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
       CASE WHEN m.status = 'active' AND m.expiry_date < ? THEN 'expired' ELSE m.status END AS eff_status
     FROM members m LEFT JOIN plans p ON p.id = m.plan_id
     ${whereSql} ORDER BY m.id DESC`,
    [t, ...args],
  );
  return rows.map((r) => ({ ...r, days_left: daysBetween(t, r.expiry_date) }));
}

const getMember = async (id: number) => (await memberRows("WHERE m.id = ?", [id]))[0];

/* ------------------------------- login ------------------------------- */

const loginAttempts = new Map<string, { count: number; until: number }>();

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
    expiringSoon: expiringSoon.slice(0, 8),
    recentPayments,
    monthly,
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
  return { ok: true };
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
    const cols = ["Name", "Phone", "Email", "Gender", "Plan", "Start date", "Expiry date", "Status", "Referred by", "Notes"];
    const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [
      cols.join(","),
      ...rows.map((m: any) =>
        [m.name, m.phone, m.email, m.gender, m.plan_name || "", m.start_date, m.expiry_date, m.eff_status, m.referred_by, m.notes].map(cell).join(","),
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

  if (method === "POST" && path === "/members") {
    if (!caps.manage_members) return forbidden();
    const b = await body(req);
    const name = String(b.name || "").trim();
    const phone = String(b.phone || "").trim();
    if (!name) return err("Name is required.");
    if (!phone) return err("Phone is required.");
    const plan = await one<any>("SELECT * FROM plans WHERE id = ?", [Number(b.plan_id)]);
    if (!plan) return err("Select a valid plan.");
    const start = isDate(b.start_date) ? b.start_date : todayStr();
    const expiry = addMonths(start, Number(plan.duration_months));
    const res = await run(
      `INSERT INTO members (name, phone, email, gender, plan_id, start_date, expiry_date, status, notes, referred_by, qr_token)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?)`,
      [
        name,
        phone,
        String(b.email || "").trim(),
        String(b.gender || ""),
        plan.id,
        start,
        expiry,
        String(b.notes || "").trim(),
        String(b.referred_by || "").trim(),
        randomToken(12),
      ],
    );
    if (b.record_payment !== false) {
      await run("INSERT INTO payments (invoice_no, member_id, amount, method, date, note) VALUES (?, ?, ?, ?, ?, ?)", [
        await nextInvoice(),
        res.id,
        plan.price,
        pickMethod(b.payment_method),
        start,
        `New membership — ${plan.name}`,
      ]);
    }
    await audit(user, "member", `Added member ${name} on ${plan.name}`);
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
      if (!name) return err("Name is required.");
      if (!phone) return err("Phone is required.");
      const planId = b.plan_id !== undefined ? Number(b.plan_id) : member.plan_id;
      const plan = planId ? await one<any>("SELECT * FROM plans WHERE id = ?", [planId]) : null;
      if (planId && !plan) return err("Select a valid plan.");
      const start = isDate(b.start_date) ? b.start_date : member.start_date;
      const status = ["active", "frozen", "inactive"].includes(b.status) ? b.status : member.status;
      let expiry = isDate(b.expiry_date) ? b.expiry_date : member.expiry_date;
      if (plan && (planId !== member.plan_id || start !== member.start_date || !isDate(b.expiry_date))) {
        expiry = addMonths(start, Number(plan.duration_months));
      }
      await run(
        `UPDATE members SET name = ?, phone = ?, email = ?, gender = ?, plan_id = ?, start_date = ?, expiry_date = ?, status = ?, notes = ?, referred_by = ? WHERE id = ?`,
        [
          name,
          phone,
          b.email !== undefined ? String(b.email).trim() : member.email,
          b.gender !== undefined ? String(b.gender) : member.gender,
          planId || null,
          start,
          expiry,
          status,
          b.notes !== undefined ? String(b.notes).trim() : member.notes,
          b.referred_by !== undefined ? String(b.referred_by).trim() : member.referred_by,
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
    await run("UPDATE members SET plan_id = ?, start_date = ?, expiry_date = ?, status = 'active' WHERE id = ?", [
      plan.id,
      start,
      expiry,
      id,
    ]);
    await run("INSERT INTO payments (invoice_no, member_id, amount, method, date, note) VALUES (?, ?, ?, ?, ?, ?)", [
      invoice,
      id,
      plan.price,
      pickMethod(b.method),
      t,
      String(b.note || "").trim() || `Renewal — ${plan.name}`,
    ]);
    await audit(user, "member", `Renewed ${member.name} on ${plan.name} (${invoice})`);
    return json({ member: await getMember(id), invoice_no: invoice });
  }

  /* ============================== PAYMENTS ============================= */
  if (method === "GET" && path === "/payments") {
    const s = (url.searchParams.get("search") || "").trim().toLowerCase();
    let rows = await all<any>(
      `SELECT pay.*, m.name AS member_name, m.phone AS member_phone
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
    await run("INSERT INTO payments (invoice_no, member_id, amount, method, date, note) VALUES (?, ?, ?, ?, ?, ?)", [
      invoice,
      member.id,
      amount,
      pickMethod(b.method),
      isDate(b.date) ? b.date : todayStr(),
      String(b.note || "").trim(),
    ]);
    await audit(user, "payment", `Recorded payment ${invoice} of ₹${amount} from ${member.name}`);
    return json({ ok: true, invoice_no: invoice }, 201);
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
    if (isMember) return forbidden();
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
    if (isMember) return forbidden();
    const t = todayStr();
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
    if (!caps.manage_training) return forbidden();
    const classId = Number(bookMatch[1]);
    const cls = await one<any>("SELECT * FROM classes WHERE id = ?", [classId]);
    if (!cls) return notFound();
    if (!cls.active) return err("This class is not active.");
    const b = await body(req);
    const member = await getMember(Number(b.member_id));
    if (!member) return err("Select a valid member.");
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
    if (isMember) return forbidden();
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
    if (!caps.manage_training) return forbidden();
    await run("DELETE FROM bookings WHERE id = ?", [Number(bookingDelMatch[1])]);
    return json({ ok: true });
  }

  if (method === "GET" && path === "/pt") {
    if (isMember) return forbidden();
    const rows = await all<any>(
      `SELECT pt.*, m.name AS member_name, tr.name AS trainer_name
       FROM pt_sessions pt JOIN members m ON m.id = pt.member_id LEFT JOIN trainers tr ON tr.id = pt.trainer_id
       ORDER BY pt.date DESC, pt.time DESC LIMIT 60`,
    );
    return json(rows);
  }
  if (method === "POST" && path === "/pt") {
    if (!caps.manage_training) return forbidden();
    const b = await body(req);
    const member = await getMember(Number(b.member_id));
    if (!member) return err("Select a valid member.");
    const trainer = b.trainer_id ? await one<any>("SELECT * FROM trainers WHERE id = ?", [Number(b.trainer_id)]) : null;
    if (b.trainer_id && !trainer) return err("Select a valid trainer.");
    const date = isDate(b.date) ? b.date : todayStr();
    const fee = Number(b.fee);
    if (!(fee >= 0)) return err("Fee must be 0 or more.");
    const res = await run(
      "INSERT INTO pt_sessions (member_id, trainer_id, date, time, fee, status, notes) VALUES (?, ?, ?, ?, ?, 'scheduled', ?)",
      [member.id, trainer ? trainer.id : null, date, String(b.time || "07:00").slice(0, 5), fee, String(b.notes || "").trim()],
    );
    await audit(user, "pt", `Scheduled PT for ${member.name} on ${date}`);
    return json({ id: res.id }, 201);
  }
  const ptMatch = path.match(/^\/pt\/(\d+)$/);
  if (ptMatch && method === "PUT") {
    if (!caps.manage_training) return forbidden();
    const id = Number(ptMatch[1]);
    const row = await one<any>("SELECT * FROM pt_sessions WHERE id = ?", [id]);
    if (!row) return notFound();
    const b = await body(req);
    const status = ["scheduled", "done", "cancelled"].includes(b.status) ? b.status : row.status;
    await run("UPDATE pt_sessions SET status = ? WHERE id = ?", [status, id]);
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
    if (isMember) return forbidden();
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
    let memberId: number | null = null;
    if (b.member_id) {
      const m = await getMember(Number(b.member_id));
      if (!m) return err("Select a valid member or leave it as walk-in.");
      memberId = m.id;
    }
    const total = Number(prod.price) * qty;
    await run(
      "INSERT INTO sales (product_id, member_id, qty, unit_price, total, method, date) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [prod.id, memberId, qty, prod.price, total, pickMethod(b.method), isDate(b.date) ? b.date : todayStr()],
    );
    await run("UPDATE products SET stock = stock - ? WHERE id = ?", [qty, prod.id]);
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
    return json({ items, count: items.length });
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

  /* ============================ INSIGHTS ============================== */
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
    const res = await run("INSERT INTO announcements (title, body, active) VALUES (?, ?, ?)", [title, text, b.active === false ? 0 : 1]);
    await audit(user, "announcement", `Posted announcement "${title}"`);
    return json({ id: res.id }, 201);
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
      await all<any>("SELECT id, username, name, role, member_id, active, created_at FROM users ORDER BY id ASC"),
    );
  }
  if (method === "POST" && path === "/users") {
    if (!caps.manage_settings) return forbidden();
    const b = await body(req);
    const name = String(b.name || "").trim();
    const username = String(b.username || "").trim().toLowerCase();
    const password = String(b.password || "");
    const role = String(b.role || "") as Role;
    if (!name) return err("Name is required.");
    if (!/^[a-z0-9._-]{3,30}$/.test(username)) return err("Username must be 3 to 30 characters: letters, numbers, dot, dash, underscore.");
    if (password.length < 6) return err("Password must be at least 6 characters.");
    if (!ROLES.includes(role)) return err("Select a valid role.");
    let memberId: number | null = null;
    if (role === "member") {
      const m = await getMember(Number(b.member_id));
      if (!m) return err("Select the member this login belongs to.");
      memberId = m.id;
    }
    const exists = await one<{ id: number }>("SELECT id FROM users WHERE lower(username) = ?", [username]);
    if (exists) return err("That username is already used.");
    const res = await run("INSERT INTO users (username, password_hash, name, role, member_id, active) VALUES (?, ?, ?, ?, ?, 1)", [
      username,
      hashPassword(password),
      name,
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
      const role = b.role !== undefined ? String(b.role) : row.role;
      const active = b.active !== undefined ? (b.active ? 1 : 0) : row.active;
      if (!name) return err("Name is required.");
      if (!/^[a-z0-9._-]{3,30}$/.test(username)) return err("Username must be 3 to 30 characters: letters, numbers, dot, dash, underscore.");
      if (!ROLES.includes(role as Role)) return err("Select a valid role.");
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
      await run("UPDATE users SET name = ?, username = ?, role = ?, member_id = ?, active = ?, password_hash = ? WHERE id = ?", [
        name,
        username,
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

  return notFound();
}

export async function handle(req: NextRequest): Promise<Response> {
  try {
    return await handleInner(req);
  } catch (e: any) {
    console.error("[api]", e);
    return err(e?.message || "Server error.", 500);
  }
}
