# ABF — All Body Fitness

A gym management web app for **ABF (All Body Fitness)**, Khamgaon. Black and red interface.
Built with Next.js (App Router) and a libSQL/SQLite database. It runs locally on your computer and deploys to Vercel.

## Features

- **Login with roles:** owner, reception, trainer, member, store manager, auditor (read-only). Each role sees only its own pages and actions. Animated login screen with floating icons, glowing rings, a light sweep, password show/hide and quick demo login buttons. Demo accounts are seeded for reception, trainer and member roles.
- **Notifications bell:** shows memberships expiring soon or expired, leads to follow up, and low stock.
- **Animated interface:** page and card transitions, count-up numbers, growing charts, staggered tables, modal and toast motion, animated login screen. It slows down for users who turn on reduced motion.
- **Account page:** every user can see their profile and change their own password.
- **Dashboard:** active members, monthly revenue, today's check-ins, expiring memberships, 6-month revenue chart, recent payments, announcements, low-stock warning.
- **Members:** add, edit, delete, search, filter, renew. Auto expiry date from the plan. QR pass per member. Body progress tracking (weight, body fat, chest, waist, arms, notes) with history per member and a trend chart. Export the member list as a CSV file.
- **Leads (owner, reception):** track enquiries from first call to joining. Status (new, contacted, trial, joined, lost), source, follow-up date with overdue warning, call link, and one-click convert to a member.
- **Plans:** membership plans with price, duration, monthly rate and member count.
- **Payments:** ledger, manual payments, auto invoice numbers, printable receipts. Expenses register (rent, salary, electricity, repairs and more).
- **Attendance:** manual check-in and check-out, QR pass check-in, live "inside now" count. Expired or frozen members are blocked.
- **Training:** trainers, weekly classes with capacity and bookings, personal training sessions. Equipment register with quantity and condition (good, needs service, broken).
- **Coaching:** workout plans and diet plans per member. Built-in generator by goal (fat loss, muscle gain, strength, endurance, general fitness).
- **Store:** products, stock, low-stock warning, sales (member or walk-in), stock auto-reduces.
- **Insights (owner, auditor):** 12-month revenue, 7-day check-ins, active members by plan, payment methods, top members by revenue, monthly net profit (revenue minus expenses), most-visits leaderboard, top referrers, audit log.
- **Settings (owner):** gym profile, staff accounts (all roles), announcements, change password, audit log.
- **Visitors log (Leads page):** log walk-in visitors, purpose, in/out time and notes. Mark a visitor out when they leave.
- **Pending dues:** pay a part of the plan price when a member joins or renews. The rest is saved as a balance. Collect the balance from the Payments page.
- **Challenges & leaderboard:** create monthly challenges with a target and reward (owner, reception, trainer). Members log their own progress. Each challenge has a live leaderboard.
- **Strength tracker:** log exercise, sets, reps and weight for each member. Shows estimated 1RM personal bests. Members can log their own workouts.
- **Store order requests:** members see the store catalog and request an order. Staff fulfill the order at the counter; stock and sales update automatically.
- **AI Business Advisor (Insights):** reads live gym data and shows tips: pending dues, expired and expiring members, inactive members, low stock, due leads, pending orders and revenue trend.
- **Email (SMTP):** owner sets the SMTP host, port, security, username, password, From name and From email in Settings. Send a test email. Send receipts by email from the receipt window. Send renewal reminders by email from the Members page. Post an announcement and email it to all active members. Recent sent and failed emails show in an email log.
- **Data & Backup (Settings):** download members, payments, expenses and leads as CSV files, download a full JSON backup, and import members from a CSV file.
- **Discount codes:** owner adds percent or flat codes with an expiry date on the Plans page. Apply a code when you add or renew a member. Code use is counted.
- **Class booking and PT requests for members:** members see the class schedule and trainers, book or cancel a class slot, and send a personal training request. Staff confirm the request and set the fee.
- **Equipment maintenance tickets:** staff report an issue on an equipment item. Open tickets show on the Training page and in the notification bell. Mark a ticket fixed when the repair is done.
- **WhatsApp reminders:** one-click WhatsApp message link for each member from the Members page.
- **Referral code:** each member gets a referral code on their dashboard.
- **BMI:** add height to a member. The body progress window shows BMI from the latest weight.
- **Birthdays:** add a date of birth to a member in Edit member. The Dashboard shows birthdays in the next 14 days with a one-click WhatsApp wish link. The notification bell shows who has a birthday today.
- **Freeze membership:** pause a member for 1 to 180 days from the Members page. Check-ins are blocked while frozen. The expiry date moves forward by the same number of days. Unfreeze any time. Frozen members turn active again on their own when the freeze ends.
- **Member feedback:** members send a 1 to 5 star rating and a comment from their dashboard. Owner, reception and auditor see all feedback and the average rating on Insights. The owner can delete a feedback entry.
- **WhatsApp reminders list:** the Members page has a WhatsApp Reminders button. It lists all members who are expiring in the next 7 days or already expired, each with a ready WhatsApp message link.
- **More CSV exports:** download attendance and store sales as CSV from Settings (Data & Backup). The member CSV also includes the date of birth.
- **Member login:** members see only their own dashboard, QR pass, payments, attendance, plans, challenges, strength log and store orders.

## Local development

Node.js is recommended. If `node` does not work on your machine, use the Bun runtime that comes with Freebuff.

```bash
# install
bun install        # or: npm install

# dev server (uses local SQLite file data/abf.db)
bun run dev        # or: npm run dev   -> http://localhost:3000

# production build
bun run build
bun run start
```

First run creates `data/abf.db` and seeds demo data: 4 plans, 7 members, trainers, classes, products and one announcement.

**Default owner login:** username `owner`, password `abf123` (or the value of `OWNER_PASSWORD`). Change it in **Settings → Change My Password** right away.

**Demo logins for other roles** (same password `abf123`, or the value of `DEMO_PASSWORD`):

| Username | Role | Linked to |
| --- | --- | --- |
| `reception` | Reception | Front Desk |
| `reception2` | Reception | Evening Reception |
| `trainer` | Trainer | Rahul Deshmukh |
| `trainer2` | Trainer | Sneha Patil |
| `member` | Member | Aarav Sharma |
| `member2` | Member | Priya Nair |

The login screen has quick demo buttons that fill these logins. **Delete or change the demo accounts in Settings before real use.**

## Environment variables

Copy `.env.example` to `.env.local` for local work. Never commit `.env*` files.

| Variable | Needed for | Notes |
| --- | --- | --- |
| `TURSO_DATABASE_URL` | Production | libSQL URL. Empty in local dev → uses `data/abf.db` |
| `TURSO_AUTH_TOKEN` | Production | Token for the Turso database |
| `SESSION_SECRET` | Production | Random string used to sign login cookies: `openssl rand -hex 32` |
| `OWNER_PASSWORD` | Optional | Password for the seeded `owner` account (default `abf123`) |
| `DEMO_PASSWORD` | Optional | Password for the seeded demo logins: reception, trainer, member (default `abf123`) |
| `BROWSERLESS_TOKEN` | Optional | Browserless API token for the remote browser example |

## Browserless remote browser (optional)

`scripts/browserless-example.mjs` connects Playwright (`playwright-core`) to a Browserless managed Chromium browser and prints the title of https://example.com/. It is a small standalone example; the app does not use it.

1. Create a free account at https://browserless.io/account/ and copy the API token.
2. Install the client: `npm install -D playwright-core`.
3. Put the token in `.env.local`: `BROWSERLESS_TOKEN=your-token`. Do not commit it.
4. Run the example:

```bash
node --env-file-if-exists=.env.local scripts/browserless-example.mjs
```

The expected output is `The page's title is: Example Domain`. The script reads `BROWSERLESS_TOKEN` from the environment and connects to `wss://production-sfo.browserless.io?token=...`. Change the host to `production-lon.browserless.io` for the Europe region.

## Email (SMTP) setup

Email is set up inside the app: **Settings → Email (SMTP)**. Fill in:

| Field | Example |
| --- | --- |
| SMTP host | `smtp.gmail.com` |
| Port | `587` (STARTTLS) or `465` (SSL/TLS) |
| Security | STARTTLS for 587, SSL/TLS for 465 |
| Username | `you@gmail.com` |
| Password / App password | Gmail App Password (not your normal password) |
| From email | `you@gmail.com` |
| From name | `All Body Fitness` |

Turn on **email sending**, save, then use **Send Test Email**. Any SMTP provider works: Gmail with an App Password, Brevo, Zoho, Mailgun, Resend SMTP or your hosting SMTP.

The SMTP password is stored in the database and is never sent back to the browser. From Gmail, turn on 2-step verification first, then create an App Password.

## Deploy to GitHub

This folder is a clean git repository. It does **not** contain the old PHP code, the Android apps, private PDFs or API keys.

```bash
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

Make the repository **private** if you want to keep the code closed.

## Deploy to Vercel

Vercel is serverless: it cannot keep a SQLite file on disk, cannot run the old PHP app, and cannot run the WhatsApp/biometric services. This app stores data in **Turso** (libSQL, SQLite-compatible) instead.

1. Push the repo to GitHub (above).
2. In Vercel, click **Add New → Project** and import the repo. Framework is detected as Next.js. Do not deploy yet.
3. In the project, open **Storage → Create Database → Turso** (Marketplace). Create a free database. Vercel adds `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` to the project automatically.
4. In **Settings → Environment Variables**, add `SESSION_SECRET` (random 32+ byte string) and optionally `OWNER_PASSWORD`.
5. Click **Deploy** (or **Redeploy**). The first request creates the tables and seeds the owner account and demo data.
6. Open the site, sign in as `owner` / `abf123`, and change the password in Settings.

Local file database and Turso use the same SQL. No migration step is needed for the first deploy.

## Project structure

```
app/
  layout.tsx              page shell + styles
  page.tsx                mounts the app
  api/[...path]/route.ts  sends all /api/* requests to lib/api.ts
lib/
  api.ts                  all API routes and roles checks
  auth.ts                 session cookie signing, capabilities
  crypto.ts               password hashing (scrypt), tokens
  db.ts                   libSQL client, schema, seed data, date helpers
  templates.ts            workout and diet plan generator
public/
  app.js                  single-page front-end
  styles.css              black and red theme
  favicon.png
data/                     local SQLite DB (gitignored)
```

## Not included

These parts of the old PHP system need external services or hardware and were left out:

- WhatsApp bot / bulk campaigns (needs a running WhatsApp Web service)
- Biometric machine sync (`iclock` devices) and face-ID login
- Google/Apple wallet passes (need Wallet issuer accounts)
- Android apps (`android_native`, `android_twa`) and 3D views
- SMS/email sending
- Multi-branch support
