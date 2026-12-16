import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { createClient, type Client, type InValue } from "@libsql/client";
import { hashPassword, randomToken } from "./crypto";

declare global {
  var __abfClient: Client | undefined;
  var __abfReady: Promise<void> | undefined;
}

function client(): Client {
  if (!globalThis.__abfClient) {
    const url = process.env.TURSO_DATABASE_URL || "";
    if (url) {
      globalThis.__abfClient = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN || undefined });
    } else {
      if (process.env.VERCEL) {
        throw new Error("Database is not set up. Add Turso storage to the Vercel project so TURSO_DATABASE_URL is set.");
      }
      mkdirSync(join(process.cwd(), "data"), { recursive: true });
      globalThis.__abfClient = createClient({ url: "file:data/abf.db" });
    }
  }
  return globalThis.__abfClient;
}

/* ------------------------------ dates ------------------------------ */

const pad = (n: number) => String(n).padStart(2, "0");

export function dateStr(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayStr(): string {
  return dateStr(new Date());
}

export function addMonths(date: string, months: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const first = new Date(y, m - 1 + months, 1);
  const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  first.setDate(Math.min(d, lastDay));
  return dateStr(first);
}

export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return dateStr(new Date(y, m - 1, d + days));
}

export function daysBetween(a: string, b: string): number {
  const [ay, am, ad] = a.split("-").map(Number);
  const [by, bm, bd] = b.split("-").map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000);
}

/* ------------------------------ client ------------------------------ */

function norm(args: unknown[]): InValue[] {
  return args.map((a) => {
    if (a === undefined || a === null) return null;
    if (typeof a === "boolean") return a ? 1 : 0;
    return a as InValue;
  });
}

function rowsToObjects(res: { columns: string[]; rows: any[] }): Record<string, any>[] {
  const cols = res.columns;
  return res.rows.map((row) => {
    const obj: Record<string, any> = {};
    for (const col of cols) obj[col] = row[col];
    return obj;
  });
}

export async function all<T = Record<string, any>>(sql: string, args: unknown[] = []): Promise<T[]> {
  const res = await client().execute({ sql, args: norm(args) });
  return rowsToObjects(res as any) as T[];
}

export async function one<T = Record<string, any>>(sql: string, args: unknown[] = []): Promise<T | undefined> {
  const rows = await all<T>(sql, args);
  return rows[0];
}

export async function run(sql: string, args: unknown[] = []): Promise<{ id: number; changes: number }> {
  const res = await client().execute({ sql, args: norm(args) });
  return { id: Number((res as any).lastInsertRowid ?? 0), changes: Number((res as any).rowsAffected ?? 0) };
}

/* ------------------------------ schema ------------------------------ */

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    email TEXT DEFAULT '',
    phone TEXT DEFAULT '',
    address TEXT DEFAULT '',
    role TEXT NOT NULL DEFAULT 'reception',
    member_id INTEGER,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS otp_codes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    code_hash TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    tries INTEGER NOT NULL DEFAULT 0,
    used INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    duration_months INTEGER NOT NULL,
    price REAL NOT NULL,
    description TEXT DEFAULT '',
    active INTEGER NOT NULL DEFAULT 1
  )`,
  `CREATE TABLE IF NOT EXISTS members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_code TEXT UNIQUE,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT DEFAULT '',
    gender TEXT DEFAULT '',
    plan_id INTEGER REFERENCES plans(id) ON DELETE SET NULL,
    start_date TEXT NOT NULL,
    expiry_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    notes TEXT DEFAULT '',
    referred_by TEXT DEFAULT '',
    qr_token TEXT NOT NULL DEFAULT '',
    photo TEXT DEFAULT '',
    address TEXT DEFAULT '',
    area TEXT DEFAULT '',
    city TEXT DEFAULT '',
    pincode TEXT DEFAULT '',
    dob TEXT DEFAULT '',
    frozen_until TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_no TEXT NOT NULL,
    member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    amount REAL NOT NULL,
    method TEXT NOT NULL DEFAULT 'Cash',
    date TEXT NOT NULL,
    note TEXT DEFAULT '',
    received_by TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    date TEXT NOT NULL,
    check_in TEXT NOT NULL,
    check_out TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS trainers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT DEFAULT '',
    specialty TEXT DEFAULT '',
    active INTEGER NOT NULL DEFAULT 1
  )`,
  `CREATE TABLE IF NOT EXISTS classes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    trainer_id INTEGER REFERENCES trainers(id) ON DELETE SET NULL,
    day_of_week INTEGER NOT NULL DEFAULT 1,
    time TEXT NOT NULL DEFAULT '07:00',
    capacity INTEGER NOT NULL DEFAULT 15,
    active INTEGER NOT NULL DEFAULT 1
  )`,
  `CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    class_id INTEGER NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    date TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS pt_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    trainer_id INTEGER REFERENCES trainers(id) ON DELETE SET NULL,
    date TEXT NOT NULL,
    time TEXT NOT NULL DEFAULT '07:00',
    fee REAL NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'scheduled',
    notes TEXT DEFAULT ''
  )`,
  `CREATE TABLE IF NOT EXISTS workout_plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    goal TEXT DEFAULT 'general_fitness',
    content TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS diet_plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    goal TEXT DEFAULT 'general_fitness',
    content TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT DEFAULT '',
    price REAL NOT NULL DEFAULT 0,
    stock INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1
  )`,
  `CREATE TABLE IF NOT EXISTS sales (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    member_id INTEGER,
    qty INTEGER NOT NULL DEFAULT 1,
    unit_price REAL NOT NULL DEFAULT 0,
    total REAL NOT NULL DEFAULT 0,
    method TEXT NOT NULL DEFAULT 'Cash',
    date TEXT NOT NULL,
    received_by TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS announcements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    body TEXT NOT NULL DEFAULT '',
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_name TEXT NOT NULL DEFAULT '',
    role TEXT NOT NULL DEFAULT '',
    action TEXT NOT NULL DEFAULT '',
    detail TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT DEFAULT '',
    amount REAL NOT NULL,
    method TEXT NOT NULL DEFAULT 'Cash',
    date TEXT NOT NULL,
    note TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS equipment (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    qty INTEGER NOT NULL DEFAULT 1,
    condition TEXT NOT NULL DEFAULT 'good',
    purchased_on TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    date TEXT NOT NULL,
    weight REAL,
    body_fat REAL,
    chest REAL,
    waist REAL,
    arms REAL,
    notes TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS progress_photos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    photo TEXT NOT NULL,
    kind TEXT NOT NULL DEFAULT 'progress',
    note TEXT DEFAULT '',
    taken_on TEXT NOT NULL DEFAULT (date('now')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT DEFAULT '',
    goal TEXT DEFAULT 'general_fitness',
    source TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'new',
    follow_up TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS visitors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT DEFAULT '',
    purpose TEXT DEFAULT 'Gym visit',
    visit_date TEXT NOT NULL,
    in_time TEXT DEFAULT '',
    out_time TEXT,
    follow_up TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'in',
    notes TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS challenges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    metric TEXT NOT NULL DEFAULT 'Check-ins',
    target INTEGER NOT NULL DEFAULT 0,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    reward TEXT DEFAULT '',
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS challenge_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    challenge_id INTEGER NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
    member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    value INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (challenge_id, member_id)
  )`,
  `CREATE TABLE IF NOT EXISTS workout_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    date TEXT NOT NULL,
    exercise TEXT NOT NULL,
    sets INTEGER NOT NULL DEFAULT 1,
    reps INTEGER NOT NULL DEFAULT 1,
    weight REAL NOT NULL DEFAULT 0,
    notes TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    qty INTEGER NOT NULL DEFAULT 1,
    total REAL NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending',
    note TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS coupons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL DEFAULT 'percent',
    value REAL NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1,
    expires_on TEXT DEFAULT '',
    used_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS equipment_tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    equipment_id INTEGER NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
    issue TEXT NOT NULL,
    reported_by TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'open',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    resolved_at TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS family_groups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    head_member_id INTEGER REFERENCES members(id) ON DELETE SET NULL,
    discount_percent REAL NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS loyalty (
    member_id INTEGER PRIMARY KEY REFERENCES members(id) ON DELETE CASCADE,
    points REAL NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS loyalty_tx (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    points REAL NOT NULL,
    reason TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS badges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    icon TEXT DEFAULT '🏅',
    threshold_type TEXT NOT NULL DEFAULT 'checkins',
    threshold_value INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS waivers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    answers TEXT NOT NULL DEFAULT '{}',
    risk_flags TEXT NOT NULL DEFAULT '',
    high_risk INTEGER NOT NULL DEFAULT 0,
    signature TEXT,
    signed_at TEXT NOT NULL DEFAULT (datetime('now')),
    signed_by TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS member_badges (
    member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    badge_id INTEGER NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
    awarded_on TEXT NOT NULL DEFAULT (date('now')),
    PRIMARY KEY (member_id, badge_id)
  )`,
  `CREATE TABLE IF NOT EXISTS email_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    to_addr TEXT NOT NULL,
    subject TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'sent',
    error TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL DEFAULT 5,
    comment TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
];

const MIGRATIONS = [
  `ALTER TABLE users ADD COLUMN email TEXT DEFAULT ''`,
  `ALTER TABLE users ADD COLUMN phone TEXT DEFAULT ''`,
  `ALTER TABLE users ADD COLUMN address TEXT DEFAULT ''`,
  `ALTER TABLE members ADD COLUMN photo TEXT DEFAULT ''`,
  `ALTER TABLE members ADD COLUMN balance REAL NOT NULL DEFAULT 0`,
  `ALTER TABLE members ADD COLUMN height_cm REAL`,
  `ALTER TABLE members ADD COLUMN dob TEXT DEFAULT ''`,
  `ALTER TABLE members ADD COLUMN frozen_until TEXT DEFAULT ''`,
  `ALTER TABLE members ADD COLUMN member_code TEXT`,
  `ALTER TABLE members ADD COLUMN family_group_id INTEGER`,
  `ALTER TABLE members ADD COLUMN address TEXT DEFAULT ''`,
  `ALTER TABLE members ADD COLUMN area TEXT DEFAULT ''`,
  `ALTER TABLE members ADD COLUMN city TEXT DEFAULT ''`,
  `ALTER TABLE members ADD COLUMN pincode TEXT DEFAULT ''`,
  `ALTER TABLE payments ADD COLUMN received_by TEXT DEFAULT ''`,
  `ALTER TABLE sales ADD COLUMN received_by TEXT DEFAULT ''`,
];

/* ------------------------------- seed ------------------------------- */

async function nextInvoiceNo(): Promise<string> {
  const row = await one<{ n: number }>("SELECT COALESCE(MAX(id), 0) + 1 AS n FROM payments");
  return `INV-${String(row?.n ?? 1).padStart(4, "0")}`;
}

async function seed() {
  const defaults: Record<string, string> = {
    gym_name: "All Body Fitness",
    tagline: "Khamgaon",
    address: "Khamgaon, Maharashtra",
    phone: "+91 98765 43210",
    email: "admin@allbodyfitness.in",
  };
  for (const [k, v] of Object.entries(defaults)) {
    await run("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)", [k, v]);
  }

  const users = await one<{ n: number }>("SELECT COUNT(*) AS n FROM users");
  if (Number(users?.n ?? 0) === 0) {
    const pw = hashPassword(process.env.OWNER_PASSWORD || "abf123");
    const ownerEmail = process.env.OWNER_EMAIL || "abf.khamgaon@gmail.com";
    await run("INSERT INTO users (username, password_hash, name, email, role, active) VALUES (?, ?, ?, ?, 'owner', 1)", [
      "owner",
      pw,
      "Gym Owner",
      ownerEmail,
    ]);
  }

  const planCount = await one<{ n: number }>("SELECT COUNT(*) AS n FROM plans");
  if (Number(planCount?.n ?? 0) === 0) {
    const insert = (name: string, months: number, price: number, description: string) =>
      run("INSERT INTO plans (name, duration_months, price, description, active) VALUES (?, ?, ?, ?, 1)", [
        name,
        months,
        price,
        description,
      ]);
    await insert("Monthly", 1, 1500, "Full gym access for one month. The easy way to start.");
    await insert("Quarterly", 3, 4000, "Three months of full access. Save ₹500.");
    await insert("Half Yearly", 6, 7500, "Six months of full access at a lower monthly rate.");
    await insert("Annual", 12, 13000, "Best value. A full year of unlimited gym access.");
  }

  const memberCount = await one<{ n: number }>("SELECT COUNT(*) AS n FROM members");
  if (Number(memberCount?.n ?? 0) === 0) {
    const plans = await all<any>("SELECT * FROM plans ORDER BY duration_months ASC");
    const byName = (name: string) => plans.find((p) => p.name === name) || plans[0];
    const t = todayStr();

    const addMember = async (
      name: string,
      phone: string,
      email: string,
      gender: string,
      planName: string,
      start: string,
      method: string,
      referredBy = "",
    ) => {
      const plan = byName(planName);
      const expiry = addMonths(start, Number(plan.duration_months));
      const token = randomToken(12);
      const res = await run(
        `INSERT INTO members (name, phone, email, gender, plan_id, start_date, expiry_date, status, notes, referred_by, qr_token)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'active', '', ?, ?)`,
        [name, phone, email, gender, plan.id, start, expiry, referredBy, token],
      );
      await run("INSERT INTO payments (invoice_no, member_id, amount, method, date, note) VALUES (?, ?, ?, ?, ?, ?)", [
        await nextInvoiceNo(),
        res.id,
        plan.price,
        method,
        start,
        `New membership — ${plan.name}`,
      ]);
      return res.id;
    };

    const aarav = await addMember("Aarav Sharma", "98200 11223", "aarav@example.com", "Male", "Monthly", addDays(t, -21), "UPI");
    const priya = await addMember("Priya Nair", "98111 44556", "priya@example.com", "Female", "Quarterly", addDays(t, -82), "UPI", "Aarav Sharma");
    const rohan = await addMember("Rohan Mehta", "98333 77889", "rohan@example.com", "Male", "Annual", addDays(t, -30), "Card");
    await addMember("Sneha Kulkarni", "98444 22334", "sneha@example.com", "Female", "Half Yearly", addDays(t, -5), "UPI");
    await addMember("Vikram Singh", "98555 66778", "vikram@example.com", "Male", "Monthly", addDays(t, -40), "Cash");
    const ananya = await addMember("Ananya Desai", "98666 33445", "ananya@example.com", "Female", "Monthly", addDays(t, -27), "Cash", "Priya Nair");
    await addMember("Kabir Khan", "98777 88990", "kabir@example.com", "Male", "Quarterly", addDays(t, -100), "Cash");

    const att = (memberId: number, checkIn: string, checkOut: string | null) =>
      run("INSERT INTO attendance (member_id, date, check_in, check_out) VALUES (?, ?, ?, ?)", [memberId, t, checkIn, checkOut]);
    await att(aarav, "06:10", "07:25");
    await att(priya, "06:55", "08:05");
    await att(ananya, "07:30", null);
    await att(rohan, "08:10", null);

    await run("INSERT INTO workout_plans (member_id, title, goal, content) VALUES (?, ?, ?, ?)", [
      aarav,
      "3-Day General Fitness",
      "general_fitness",
      "Plan for: Aarav Sharma\nGoal: General Fitness\n\nDAY 1 — FULL BODY\n• Squat — 3 x 12\n• Push-ups — 3 x 12\n• Lat pulldown — 3 x 12\n• Plank — 3 x 30 sec\n\nDAY 2 — CARDIO\n• 20–30 min brisk walk or cycle\n\nDAY 3 — REST\n• 10 min stretching",
    ]);
    await run("INSERT INTO diet_plans (member_id, title, goal, content) VALUES (?, ?, ?, ?)", [
      aarav,
      "Balanced Daily Meal Plan (approx. 2000 kcal)",
      "general_fitness",
      "Plan for: Aarav Sharma\nGoal: General Fitness\n\nBREAKFAST\n• Poha or oats — 1 bowl\n• 1 egg or 50 g paneer\n\nLUNCH\n• 2 roti + dal + sabzi + salad + curd\n\nDINNER\n• 2 roti + paneer or chicken sabzi\n\nRULES\n• Drink 2.5 litres water\n• Walk 20 minutes daily",
    ]);
  }

  /* demo logins for staff and member roles (delete them in Settings before real use) */
  const demoPw = process.env.DEMO_PASSWORD || "abf123";
  const demoAccounts: { username: string; name: string; role: string; memberName?: string; email?: string }[] = [
    { username: "reception", name: "Front Desk", role: "reception", email: "abf.khamgaon@gmail.com" },
    { username: "reception2", name: "Evening Reception", role: "reception", email: "abf.khamgaon@gmail.com" },
    { username: "trainer", name: "Rahul Deshmukh", role: "trainer" },
    { username: "trainer2", name: "Sneha Patil", role: "trainer" },
    { username: "member", name: "Aarav Sharma", role: "member", memberName: "Aarav Sharma" },
    { username: "member2", name: "Priya Nair", role: "member", memberName: "Priya Nair" },
  ];
  for (const acc of demoAccounts) {
    const exists = await one<{ id: number }>("SELECT id FROM users WHERE lower(username) = ?", [acc.username]);
    if (exists) continue;
    let memberId: number | null = null;
    if (acc.role === "member") {
      const m = await one<{ id: number }>("SELECT id FROM members WHERE name = ? LIMIT 1", [acc.memberName || ""]);
      if (!m) continue;
      memberId = Number(m.id);
    }
    await run("INSERT INTO users (username, password_hash, name, email, role, member_id, active) VALUES (?, ?, ?, ?, ?, ?, 1)", [
      acc.username,
      hashPassword(demoPw),
      acc.name,
      acc.email || "",
      acc.role,
      memberId,
    ]);
  }

  const trainerCount = await one<{ n: number }>("SELECT COUNT(*) AS n FROM trainers");
  if (Number(trainerCount?.n ?? 0) === 0) {
    const t1 = await run("INSERT INTO trainers (name, phone, specialty, active) VALUES (?, ?, ?, 1)", [
      "Rahul Deshmukh",
      "98220 11001",
      "Strength & Conditioning",
    ]);
    const t2 = await run("INSERT INTO trainers (name, phone, specialty, active) VALUES (?, ?, ?, 1)", [
      "Sneha Patil",
      "98220 11002",
      "Yoga & Mobility",
    ]);
    const t3 = await run("INSERT INTO trainers (name, phone, specialty, active) VALUES (?, ?, ?, 1)", [
      "Amit Wankhede",
      "98220 11003",
      "HIIT & CrossFit",
    ]);
    const cls = (name: string, trainer: number, day: number, time: string, cap: number) =>
      run("INSERT INTO classes (name, trainer_id, day_of_week, time, capacity, active) VALUES (?, ?, ?, ?, ?, 1)", [
        name,
        trainer,
        day,
        time,
        cap,
      ]);
    await cls("Morning HIIT", t3.id, 1, "06:30", 15);
    await cls("Strength Basics", t1.id, 2, "07:00", 12);
    await cls("Power Yoga", t2.id, 3, "18:30", 20);
    await cls("Evening CrossFit", t3.id, 4, "19:00", 15);
    await cls("Weekend Mobility", t2.id, 6, "08:00", 20);
  }

  const productCount = await one<{ n: number }>("SELECT COUNT(*) AS n FROM products");
  if (Number(productCount?.n ?? 0) === 0) {
    const prod = (name: string, category: string, price: number, stock: number) =>
      run("INSERT INTO products (name, category, price, stock, active) VALUES (?, ?, ?, ?, 1)", [name, category, price, stock]);
    await prod("Whey Protein 1kg", "Supplements", 3200, 12);
    await prod("Pre-Workout 300g", "Supplements", 1800, 8);
    await prod("BCAA 250g", "Supplements", 1500, 5);
    await prod("Shaker Bottle", "Accessories", 350, 25);
  }

  const annCount = await one<{ n: number }>("SELECT COUNT(*) AS n FROM announcements");
  if (Number(annCount?.n ?? 0) === 0) {
    await run("INSERT INTO announcements (title, body, active) VALUES (?, ?, 1)", [
      "New Morning HIIT batch",
      "Morning HIIT now starts at 6:30 AM every Monday. Book your slot at the front desk.",
    ]);
  }

  const equipCount = await one<{ n: number }>("SELECT COUNT(*) AS n FROM equipment");
  if (Number(equipCount?.n ?? 0) === 0) {
    const eq = (name: string, qty: number, condition: string, purchased_on: string, notes = "") =>
      run("INSERT INTO equipment (name, qty, condition, purchased_on, notes) VALUES (?, ?, ?, ?, ?)", [
        name,
        qty,
        condition,
        purchased_on,
        notes,
      ]);
    await eq("Treadmill", 4, "good", addDays(todayStr(), -240));
    await eq("Dumbbell set (5–25 kg)", 6, "good", addDays(todayStr(), -400));
    await eq("Rowing machine", 2, "needs_service", addDays(todayStr(), -300), "Belt slips at high speed");
    await eq("Bench press station", 3, "good", addDays(todayStr(), -180));
    await eq("Cable crossover", 1, "good", addDays(todayStr(), -90));
  }

  const expenseCount = await one<{ n: number }>("SELECT COUNT(*) AS n FROM expenses");
  if (Number(expenseCount?.n ?? 0) === 0) {
    const ex = (title: string, category: string, amount: number, method: string, date: string) =>
      run("INSERT INTO expenses (title, category, amount, method, date) VALUES (?, ?, ?, ?, ?)", [
        title,
        category,
        amount,
        method,
        date,
      ]);
    await ex("Electricity bill", "Electricity", 4200, "UPI", addDays(todayStr(), -6));
    await ex("Trainer salary — Rahul", "Salary", 12000, "Bank", addDays(todayStr(), -4));
    await ex("Rowing machine service", "Maintenance", 1800, "Cash", addDays(todayStr(), -10));
  }

  const leadCount = await one<{ n: number }>("SELECT COUNT(*) AS n FROM leads");
  if (Number(leadCount?.n ?? 0) === 0) {
    const lt = todayStr();
    const lead = (name: string, phone: string, goal: string, source: string, status: string, followUp: string, notes = "") =>
      run("INSERT INTO leads (name, phone, goal, source, status, follow_up, notes) VALUES (?, ?, ?, ?, ?, ?, ?)", [
        name,
        phone,
        goal,
        source,
        status,
        followUp,
        notes,
      ]);
    await lead("Nikhil Joshi", "98230 44556", "fat_loss", "Instagram", "new", lt, "Wants to join after office hours.");
    await lead("Pooja Sharma", "98500 12345", "general_fitness", "Walk-in", "contacted", addDays(lt, 2), "Asked about the quarterly plan.");
    await lead("Sahil Verma", "98900 77881", "muscle_gain", "Referral", "trial", addDays(lt, 1), "Trial started. Friend of Rohan Mehta.");
    await lead("Meera Iyer", "97650 33221", "general_fitness", "Facebook", "lost", "", "Moved to another city.");
  }

  const visitorCount = await one<{ n: number }>("SELECT COUNT(*) AS n FROM visitors");
  if (Number(visitorCount?.n ?? 0) === 0) {
    const t = todayStr();
    await run(
      "INSERT INTO visitors (name, phone, purpose, visit_date, in_time, out_time, status, notes) VALUES (?, ?, ?, ?, ?, ?, 'out', ?)",
      ["Kiran Pawar", "98221 55443", "Gym visit", t, "10:15", "10:40", "Wants a monthly plan."],
    );
    await run(
      "INSERT INTO visitors (name, phone, purpose, visit_date, in_time, status, notes) VALUES (?, ?, ?, ?, ?, 'in', ?)",
      ["Ganesh More", "98901 22110", "Trial workout", t, "11:05", "Friend of Sahil Verma."],
    );
  }

  const challengeCount = await one<{ n: number }>("SELECT COUNT(*) AS n FROM challenges");
  if (Number(challengeCount?.n ?? 0) === 0) {
    const t = todayStr();
    const c1 = (
      await run(
        "INSERT INTO challenges (title, metric, target, start_date, end_date, reward, active) VALUES (?, ?, ?, ?, ?, ?, 1)",
        ["30-Day Consistency Challenge", "Check-ins", 20, addDays(t, -7), addDays(t, 23), "1 month free membership"],
      )
    ).id;
    const c2 = (
      await run(
        "INSERT INTO challenges (title, metric, target, start_date, end_date, reward, active) VALUES (?, ?, ?, ?, ?, ?, 1)",
        ["Summer Fat Loss Challenge", "Kg lost", 6, addDays(t, -12), addDays(t, 18), "10% off next renewal"],
      )
    ).id;
    const ms = await all<{ id: number }>("SELECT id FROM members ORDER BY id ASC LIMIT 4");
    const scores: [number, number, number][] = [
      [c1, 0, 12],
      [c1, 1, 9],
      [c1, 2, 7],
      [c2, 0, 2],
      [c2, 3, 3],
    ];
    for (const [c, idx, value] of scores) {
      const m = ms[Number(idx)];
      if (m) {
        await run("INSERT OR IGNORE INTO challenge_entries (challenge_id, member_id, value) VALUES (?, ?, ?)", [c, Number(m.id), value]);
      }
    }
  }

  const logCount = await one<{ n: number }>("SELECT COUNT(*) AS n FROM workout_logs");
  if (Number(logCount?.n ?? 0) === 0) {
    const m = await one<{ id: number }>("SELECT id FROM members WHERE name = 'Aarav Sharma' LIMIT 1");
    if (m) {
      const t = todayStr();
      await run("INSERT INTO workout_logs (member_id, date, exercise, sets, reps, weight, notes) VALUES (?, ?, ?, ?, ?, ?, ?)", [
        m.id,
        addDays(t, -5),
        "Bench Press",
        3,
        10,
        40,
        "",
      ]);
      await run("INSERT INTO workout_logs (member_id, date, exercise, sets, reps, weight, notes) VALUES (?, ?, ?, ?, ?, ?, ?)", [
        m.id,
        t,
        "Bench Press",
        3,
        8,
        45,
        "Felt strong",
      ]);
      await run("INSERT INTO workout_logs (member_id, date, exercise, sets, reps, weight, notes) VALUES (?, ?, ?, ?, ?, ?, ?)", [
        m.id,
        t,
        "Squat",
        4,
        8,
        60,
        "",
      ]);
    }
  }

  const couponCount = await one<{ n: number }>("SELECT COUNT(*) AS n FROM coupons");
  if (Number(couponCount?.n ?? 0) === 0) {
    await run("INSERT INTO coupons (code, type, value, active, expires_on) VALUES (?, 'percent', ?, 1, '')", ["ABF10", 10]);
    await run("INSERT INTO coupons (code, type, value, active, expires_on) VALUES (?, 'flat', ?, 1, '')", ["NEW200", 200]);
  }

  const badgeCount = await one<{ n: number }>("SELECT COUNT(*) AS n FROM badges");
  if (Number(badgeCount?.n ?? 0) === 0) {
    const ins = (code, name, description, icon, type, value) =>
      run("INSERT INTO badges (code, name, description, icon, threshold_type, threshold_value) VALUES (?, ?, ?, ?, ?, ?)", [code, name, description, icon, type, value]);
    await ins("first_checkin", "First Step", "Completed your first check-in.", "👟", "checkins", 1);
    await ins("regular_10", "Regular", "10 check-ins completed.", "🔥", "checkins", 10);
    await ins("dedicated_50", "Dedicated", "50 check-ins completed.", "💪", "checkins", 50);
    await ins("century_100", "Century", "100 check-ins completed.", "🏆", "checkins", 100);
    await ins("referrer_3", "Networker", "Referred 3 members.", "🤝", "referrals", 3);
    await ins("referrer_10", "Ambassador", "Referred 10 members.", "🌟", "referrals", 10);
    await ins("loyal_365", "Loyal Member", "Member for a full year.", "❤️", "tenure_days", 365);
    await ins("challenge_win", "Challenge Champion", "Completed a challenge target.", "🥇", "challenges", 1);
  }

  const ticketCount = await one<{ n: number }>("SELECT COUNT(*) AS n FROM equipment_tickets");
  if (Number(ticketCount?.n ?? 0) === 0) {
    const eq = await one<{ id: number }>("SELECT id FROM equipment WHERE name = 'Rowing machine' LIMIT 1");
    if (eq) {
      await run("INSERT INTO equipment_tickets (equipment_id, issue, reported_by, status) VALUES (?, ?, ?, 'open')", [
        eq.id,
        "Belt slips at high speed. Needs a new belt.",
        "Gym Owner",
      ]);
    }
  }

  const progressCount = await one<{ n: number }>("SELECT COUNT(*) AS n FROM progress");
  if (Number(progressCount?.n ?? 0) === 0) {
    const m = await one<{ id: number; name: string }>("SELECT id, name FROM members WHERE name = 'Aarav Sharma' LIMIT 1");
    if (m) {
      const t = todayStr();
      await run(
        "INSERT INTO progress (member_id, date, weight, body_fat, chest, waist, arms, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [m.id, addDays(t, -30), 78.5, 22, 98, 92, 33, "Starting measurements"],
      );
      await run(
        "INSERT INTO progress (member_id, date, weight, body_fat, chest, waist, arms, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [m.id, addDays(t, -2), 76.2, 20.4, 99, 89.5, 34, "Feeling stronger"],
      );
    }
  }
}

async function init() {
  for (const sql of SCHEMA) await run(sql);
  for (const sql of MIGRATIONS) {
    try {
      await run(sql);
    } catch {
      /* column already exists */
    }
  }
  await run("UPDATE members SET member_code = 'ABF' || id WHERE member_code IS NULL OR member_code = '' OR member_code LIKE 'M%' ");
  await seed();
}

export function initDb(): Promise<void> {
  if (!globalThis.__abfReady) {
    globalThis.__abfReady = init().catch((e) => {
      globalThis.__abfReady = undefined;
      throw e;
    });
  }
  return globalThis.__abfReady;
}
