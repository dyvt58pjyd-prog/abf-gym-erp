/* ============================================================
   ABF — All Body Fitness · front-end app (single page)
   ============================================================ */
(() => {
  "use strict";

  /* ------------------------------ icons ------------------------------ */
  const svg = (inner) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

  const ic = {
    grid: svg('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
    menu: svg('<path d="M3 6h18M3 12h18M3 18h18"/>'),
    users: svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
    tag: svg('<path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82Z"/><circle cx="7" cy="7" r="1.4"/>'),
    card: svg('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>'),
    calendarCheck: svg('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/>'),
    dumbbell: svg('<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>'),
    clipboard: svg('<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 12h6M9 16h6"/>'),
    cart: svg('<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>'),
    chart: svg('<path d="M3 3v18h18"/><path d="M7 16v-5M12 16V8M17 16v-8"/>'),
    settings: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    search: svg('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'),
    edit: svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
    trash: svg('<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/>'),
    close: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
    check: svg('<path d="m5 13 4 4L19 7"/>'),
    money: svg('<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>'),
    clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    calendar: svg('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
    qr: svg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 21h1M21 14h-1"/>'),
    logout: svg('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>'),
    printer: svg('<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>'),
    eye: svg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>'),
    wallet: svg('<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>'),
    user: svg('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
    activity: svg('<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>'),
    bell: svg('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>'),
    target: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>'),
    download: svg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>'),
    trend: svg('<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>'),
    phone: svg('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z"/>'),
    trophy: svg('<path d="M6 9H4a2 2 0 0 1-2-2V5h4M18 9h2a2 2 0 0 0 2-2V5h-4"/><path d="M6 5h12v5a6 6 0 0 1-12 0Z"/><path d="M12 16v4M8 20h8"/>'),
    chat: svg('<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8Z"/>'),
    box: svg('<path d="M21 8v8a2 2 0 0 1-1 1.73l-7 4a2 2 0 0 1-2 0l-7-4A2 2 0 0 1 3 16V8a2 2 0 0 1 1-1.73l7-4a2 2 0 0 1 2 0l7 4A2 2 0 0 1 21 8Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>'),
    spark: svg('<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2Z"/>'),
    lock: svg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'),
    mail: svg('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'),
    freeze: svg('<path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9 4.9 19.1"/><path d="m9 4 3 2 3-2M9 20l3-2 3 2M4 9l2 3-2 3M20 9l-2 3 2 3"/>'),
    play: svg('<path d="m6 4 14 8-14 8Z"/>'),
    gift: svg('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>'),
    star: svg('<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1Z"/>'),
  };

  const DEMO_LOGINS = [
    { user: "owner", label: "Owner" },
    { user: "reception", label: "Reception" },
    { user: "reception2", label: "Reception 2" },
    { user: "trainer", label: "Trainer" },
    { user: "trainer2", label: "Trainer 2" },
    { user: "member", label: "Member" },
    { user: "member2", label: "Member 2" },
  ];

  function parseCsv(text) {
    const rows = [];
    let row = [], cell = "", inQ = false;
    const s = String(text || "").replace(/^\uFEFF/, "");
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (inQ) {
        if (ch === '"' && s[i + 1] === '"') {
          cell += '"';
          i++;
        } else if (ch === '"') inQ = false;
        else cell += ch;
      } else if (ch === '"') inQ = true;
      else if (ch === ",") {
        row.push(cell);
        cell = "";
      } else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && s[i + 1] === "\n") i++;
        row.push(cell);
        if (row.some((c) => c.trim() !== "")) rows.push(row);
        row = [];
        cell = "";
      } else cell += ch;
    }
    row.push(cell);
    if (row.some((c) => c.trim() !== "")) rows.push(row);
    if (rows.length < 2) return [];
    const headers = rows[0].map((h) => h.trim().toLowerCase().replace(/\s+/g, "_"));
    return rows.slice(1).map((r) => {
      const o = {};
      headers.forEach((h, i) => (o[h] = (r[i] ?? "").trim()));
      return o;
    });
  }

  function waLink(phone, text) {
    const digits = String(phone || "").replace(/\D/g, "");
    const num = digits.length === 10 ? "91" + digits : digits;
    return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
  }

  /* ------------------------------ helpers ----------------------------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const state = { me: null, caps: {}, gym: {}, members: [], payments: [], plansPage: [], wk: [], dt: [], expenses: [], leads: [], visitors: [], logs: [], challenges: [], challengeMembers: [], notifications: [] };

  const moneyFmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
  const fmtMoney = (n) => moneyFmt.format(Number(n) || 0);
  const shortMoney = (n) => {
    n = Number(n) || 0;
    if (n >= 100000) return "₹" + (n / 100000).toFixed(n % 100000 === 0 ? 0 : 1) + "L";
    if (n >= 1000) return "₹" + (n / 1000).toFixed(n % 1000 === 0 ? 0 : 1) + "k";
    return "₹" + n;
  };

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "");

  const pad = (n) => String(n).padStart(2, "0");
  const dateISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const todayISO = () => dateISO(new Date());
  const fmtDate = (s) => {
    if (!s) return "—";
    const [y, m, d] = String(s).slice(0, 10).split("-").map(Number);
    if (!y || !m || !d) return "—";
    return new Date(y, m - 1, d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  };
  const fmtStamp = (s) => {
    if (!s) return "—";
    const str = String(s);
    return `${fmtDate(str.slice(0, 10))} · ${str.slice(11, 16)}`;
  };
  const longDate = () =>
    new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  function addMonths(dateStr, months) {
    const [y, m, d] = dateStr.split("-").map(Number);
    const dt = new Date(y, m - 1 + months, 1);
    const lastDay = new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate();
    dt.setDate(Math.min(d, lastDay));
    return dateISO(dt);
  }

  function addDaysISO(dateStr, days) {
    const [y, m, d] = dateStr.split("-").map(Number);
    return dateISO(new Date(y, m - 1, d + days));
  }

  function bdayLabel(dob) {
    const parts = String(dob || "").split("-").map(Number);
    if (parts.length < 3 || !parts[1] || !parts[2]) return "";
    return new Date(2000, parts[1] - 1, parts[2]).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  }

  const GOALS = [
    { value: "general_fitness", label: "General Fitness" },
    { value: "fat_loss", label: "Fat Loss" },
    { value: "muscle_gain", label: "Muscle Gain" },
    { value: "strength", label: "Strength" },
    { value: "endurance", label: "Endurance" },
  ];
  const goalLabel = (g) => (GOALS.find((x) => x.value === g) || GOALS[0]).label;
  const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  function initials(name) {
    return String(name || "?")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase();
  }
  const avatar = (name, photo) => photo ? `<img class="avatar" src="${esc(photo)}" alt="${esc(initials(name))}" style="object-fit:cover" />` : `<span class="avatar">${esc(initials(name))}</span>`;
  const pill = (key, label) => `<span class="pill pill-${key}">${esc(label ?? cap(key))}</span>`;

  function memberPill(m) {
    if (m.eff_status === "active" && m.days_left <= 7) return pill("expiring", "Expiring soon");
    return pill(m.eff_status, cap(m.eff_status));
  }
  function expiryNote(m) {
    if (m.eff_status === "expired") {
      const d = Math.abs(m.days_left);
      return `<span class="neg">Expired ${d} day${d === 1 ? "" : "s"} ago</span>`;
    }
    if (m.eff_status === "active") {
      if (m.days_left === 0) return `<span class="warn">Expires today</span>`;
      return `<span class="${m.days_left <= 7 ? "warn" : "muted"}">${m.days_left} day${m.days_left === 1 ? "" : "s"} left</span>`;
    }
    return "";
  }

  function options(items, selected, placeholder = "") {
    let html = placeholder ? `<option value="">${esc(placeholder)}</option>` : "";
    html += items
      .map(
        (o) =>
          `<option value="${esc(o.value)}" ${String(o.value) === String(selected ?? "") ? "selected" : ""} ${o.disabled ? "disabled" : ""}>${esc(o.label)}</option>`,
      )
      .join("");
    return html;
  }

  function chartBars(series, compact = false) {
    const max = Math.max(1, ...series.map((s) => Number(s.total) || 0));
    return `<div class="chart-bars ${compact ? "compact" : ""}">${series
      .map((s, i) => {
        const h = Math.max(4, Math.round(((Number(s.total) || 0) / max) * 100));
        return `<div class="bar-col" title="${esc(s.label)}: ${fmtMoney(s.total)}" style="animation-delay:${i * 40}ms">
          ${compact ? "" : `<div class="bar-val">${shortMoney(s.total)}</div>`}
          <div class="bar-track"><div class="bar" style="height:${h}%;animation-delay:${i * 55}ms"></div></div>
          <div class="bar-label">${esc(s.label)}</div>
        </div>`;
      })
      .join("")}</div>`;
  }

  /* --------------------------- animations ----------------------------- */
  const reduceMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function animateCounters() {
    if (reduceMotion()) return;
    $$(".stat-value").forEach((el) => {
      const raw = el.textContent.trim();
      const m = raw.match(/^(-?₹?)([\d,]+(?:\.\d+)?)(.*)$/);
      if (!m) return;
      const prefix = m[1];
      const end = Number(m[2].replace(/,/g, ""));
      const suffix = m[3];
      if (!isFinite(end) || end === 0) return;
      const money = raw.includes("₹");
      const neg = prefix.startsWith("-");
      const first = raw.replace(/^[\d,]+/, "0");
      const fmt = (v) => (money ? `${neg ? "-" : ""}₹${Math.round(Math.abs(v)).toLocaleString("en-IN")}` : `${neg ? "-" : ""}${Math.round(Math.abs(v)).toLocaleString("en-IN")}${suffix}`);
      const t0 = performance.now();
      const dur = 750;
      el.textContent = fmt(0);
      const step = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(end * e);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  /* ------------------------------- api -------------------------------- */
  async function api(path, opts = {}) {
    const res = await fetch("/api" + path, {
      ...opts,
      headers: { "Content-Type": "application/json" },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    let data = null;
    try {
      data = await res.json();
    } catch {
      /* no json */
    }
    if (res.status === 401 && path !== "/auth/login" && path !== "/auth/me" && state.me) {
      state.me = null;
      showLogin("Your session has ended. Sign in again.");
      throw new Error("Please sign in again.");
    }
    if (!res.ok) throw new Error((data && (data.error || data.message)) || "Something went wrong.");
    return data;
  }

  /* ----------------------------- toasts ------------------------------- */
  function toast(message, type = "ok") {
    const root = $("#toast-root");
    if (!root) return;
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.innerHTML = `<span class="toast-dot"></span><span>${esc(message)}</span>`;
    root.appendChild(el);
    requestAnimationFrame(() => el.classList.add("show"));
    setTimeout(() => {
      el.classList.remove("show");
      setTimeout(() => el.remove(), 280);
    }, 3200);
  }

  /* ----------------------------- modals ------------------------------- */
  function openModal({ title, subtitle = "", body }) {
    const root = $("#modal-root");
    root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}">
          <div class="modal-head">
            <div>
              <div class="modal-eyebrow">${esc(subtitle)}</div>
              <h2>${esc(title)}</h2>
            </div>
            <button type="button" class="icon-btn" data-close aria-label="Close">${ic.close}</button>
          </div>
          <div class="modal-body">${body}</div>
        </div>
      </div>`;
    const backdrop = root.querySelector(".modal-backdrop");
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });
    root.querySelector("[data-close]").addEventListener("click", closeModal);
    document.body.style.overflow = "hidden";
    return root.querySelector(".modal");
  }

  function closeModal() {
    const root = $("#modal-root");
    const backdrop = root && root.querySelector(".modal-backdrop");
    document.body.style.overflow = "";
    if (!backdrop) {
      if (root) root.innerHTML = "";
      return;
    }
    backdrop.classList.add("closing");
    setTimeout(() => {
      if (root && backdrop.parentNode === root) root.innerHTML = "";
    }, 150);
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && $("#modal-root") && $("#modal-root").innerHTML) closeModal();
  });

  function confirmModal({ title, subtitle = "This cannot be undone", message, confirmLabel = "Delete", onConfirm }) {
    const modal = openModal({
      title,
      subtitle,
      body: `<div class="modal-confirm">
        <p>${message}</p>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" data-cancel>Cancel</button>
          <button type="button" class="btn btn-danger" data-confirm>${esc(confirmLabel)}</button>
        </div>
      </div>`,
    });
    $("[data-cancel]", modal).addEventListener("click", closeModal);
    $("[data-confirm]", modal).addEventListener("click", async () => {
      const btn = $("[data-confirm]", modal);
      btn.disabled = true;
      try {
        await onConfirm();
      } catch (e) {
        toast(e.message, "err");
        btn.disabled = false;
      }
    });
  }

  function openEmailModal({ title = "Send Email", subtitle = "", to = "", subject = "", message = "", test = false }) {
    const modal = openModal({
      title,
      subtitle,
      body: `<form id="email-form" class="form">
        <label class="field"><span>To (email) *</span><input class="input" type="email" name="to" required value="${esc(to)}" placeholder="name@example.com" /></label>
        ${
          test
            ? `<p class="cell-sub">Sends a small test message with your saved SMTP settings.</p>`
            : `<label class="field"><span>Subject *</span><input class="input" name="subject" required value="${esc(subject)}" placeholder="Subject" /></label>
               <label class="field"><span>Message *</span><textarea class="input" name="text" rows="7" required placeholder="Write your message...">${esc(message)}</textarea></label>`
        }
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">${ic.mail} ${test ? "Send Test Email" : "Send Email"}</button></div>
      </form>`,
    });
    const form = $("#email-form", modal);
    $("[data-cancel]", form).addEventListener("click", closeModal);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const btn = $("button[type=submit]", form);
      btn.disabled = true;
      try {
        if (test) {
          await api("/smtp/test", { method: "POST", body: { to: String(fd.get("to") || "").trim() } });
          toast("Test email sent. Check the inbox.");
        } else {
          await api("/email/send", {
            method: "POST",
            body: {
              to: String(fd.get("to") || "").trim(),
              subject: String(fd.get("subject") || "").trim(),
              text: String(fd.get("text") || "").trim(),
            },
          });
          toast("Email sent.");
        }
        closeModal();
      } catch (err) {
        btn.disabled = false;
        toast(err.message, "err");
      }
    });
  }

  /* ------------------------------ auth -------------------------------- */
  async function showLogin(message = "") {
    let info = { gym_name: "All Body Fitness", tagline: "" };
    try {
      const r = await fetch("/api/public/info");
      if (r.ok) info = await r.json();
    } catch {
      /* ignore */
    }
    $("#root").innerHTML = `
      <div class="auth-screen">
        <div class="auth-bg" aria-hidden="true">
          <span class="auth-grid"></span>
          <span class="auth-ring ring-1"></span>
          <span class="auth-ring ring-2"></span>
          <span class="auth-float fl-1">${ic.dumbbell}</span>
          <span class="auth-float fl-2">${ic.activity}</span>
          <span class="auth-float fl-3">${ic.trophy}</span>
          <span class="auth-float fl-4">${ic.target}</span>
          <span class="auth-streak s-1"></span>
          <span class="auth-streak s-2"></span>
          <span class="auth-streak s-3"></span>
        </div>
        <div class="auth-card" id="auth-card">
          <div class="auth-logo-card">
            <img src="/logo.png" alt="${esc(info.gym_name || "All Body Fitness")} logo" class="auth-logo" width="640" height="362" />
          </div>
          <div class="auth-hello">Welcome back</div>
          <div class="auth-sub">${esc(info.tagline || "Staff & member portal")} · Sign in to continue</div>
          <div class="auth-error" id="login-error" ${message ? 'style="display:block"' : ""}>${esc(message)}</div>
          <form id="login-form" class="form auth-form" ${''}>
            <label class="field auth-field"><span>Username</span>
              <div class="auth-input-wrap">${ic.user}<input class="input" name="username" id="login-username" required autocomplete="username" placeholder="e.g. owner" /></div>
            </label>
            <label class="field auth-field"><span>Password</span>
              <div class="auth-input-wrap">${ic.lock}<input class="input" type="password" name="password" id="login-password" required autocomplete="current-password" placeholder="Your password" /><button type="button" class="auth-eye" id="toggle-pw" aria-label="Show password" title="Show password">${ic.eye}</button></div>
            </label>
            <button type="submit" class="btn btn-primary btn-block auth-submit" id="login-btn"><span class="auth-btn-label">Sign In</span></button>
            <div class="auth-forgot"><button type="button" class="link-btn" id="forgot-link">Forgot password?</button></div>
          </form>

          <!-- 2FA step (shown after password when account has email) -->
          <div id="twofa-panel" style="display:none">
            <div class="otp-status" id="twofa-status"></div>
            <div class="otp-boxes" id="twofa-boxes">
              ${Array.from({ length: 6 }, (_, i) => `<input class="otp-box" type="text" inputmode="numeric" maxlength="1" data-idx="${i}" autocomplete="one-time-code" />`).join("")}
            </div>
            <button type="button" class="btn btn-primary btn-block auth-submit" id="twofa-verify"><span class="auth-btn-label">Verify &amp; Sign In</span></button>
            <div class="otp-resend">
              <span id="twofa-timer"></span>
              <button type="button" class="link-btn" id="twofa-resend" disabled>Resend code</button>
            </div>
            <button type="button" class="link-btn" id="twofa-back" style="margin-top:10px">Back to sign in</button>
          </div>

          <!-- Forgot password panel -->
          <div id="forgot-panel" style="display:none">
            <label class="field auth-field"><span>Username or email</span>
              <div class="auth-input-wrap">${ic.user}<input class="input" id="forgot-username" autocomplete="username" placeholder="e.g. owner" /></div>
            </label>
            <button type="button" class="btn btn-primary btn-block auth-submit" id="forgot-send"><span class="auth-btn-label">Send reset code</span></button>
            <div id="forgot-step2" style="display:none;margin-top:14px">
              <div class="otp-boxes" id="forgot-boxes">
                ${Array.from({ length: 6 }, (_, i) => `<input class="otp-box" type="text" inputmode="numeric" maxlength="1" data-idx="${i}" autocomplete="one-time-code" />`).join("")}
              </div>
              <label class="field auth-field" style="margin-top:10px"><span>New password</span>
                <div class="auth-input-wrap">${ic.lock}<input class="input" type="password" id="forgot-newpw" placeholder="At least 6 characters" /></div>
              </label>
              <div class="otp-status" id="forgot-status"></div>
              <button type="button" class="btn btn-primary btn-block auth-submit" id="forgot-reset"><span class="auth-btn-label">Reset password</span></button>
            </div>
            <button type="button" class="link-btn" id="forgot-back" style="margin-top:10px">Back to sign in</button>
          </div>
          <div class="auth-demo">
            <div class="auth-demo-title">Quick demo logins</div>
            <div class="auth-demo-chips">${DEMO_LOGINS.map(
              (d) => `<button type="button" class="auth-chip" data-demo-user="${esc(d.user)}" data-demo-label="${esc(d.label)}">${esc(d.label)}</button>`,
            ).join("")}</div>
            <div class="auth-demo-note">Tap a role to fill the form. Password for demo logins: <code>abf123</code>.<br />Change or delete demo logins in Settings before real use.</div>
          </div>
          <div class="auth-foot">Do not share your password · Ask the owner for help</div>
        </div>
      </div>`;
    const card = $("#auth-card");

    /* ---------- 2FA + forgot password handlers ---------- */
    const loginForm = $("#login-form");
    const loginUsername = $("#login-username");
    const loginPassword = $("#login-password");
    const loginBtn = $("#login-btn");
    const loginError = $("#login-error");

    // password show/hide
    const pwToggle = $("#toggle-pw");
    pwToggle.addEventListener("click", () => {
      const show = loginPassword.type === "password";
      loginPassword.type = show ? "text" : "password";
      pwToggle.classList.toggle("on", show);
    });

    // demo chips
    $$(".auth-chip", $("#root")).forEach((chip) => {
      chip.addEventListener("click", () => {
        $$(".auth-chip").forEach((c) => c.classList.remove("on"));
        chip.classList.add("on");
        loginUsername.value = chip.dataset.demoUser || "";
        loginPassword.value = "abf123";
        loginError.style.display = "none";
        loginError.classList.remove("show");
        card.classList.remove("shake");
        loginBtn.focus();
      });
    });

    let twofaUsername = "";
    let twofaPassword = "";
    let twofaTimer = null;
    const twofaBoxes = $$(".otp-box", $("#twofa-boxes"));
    const twofaStatus = $("#twofa-status");
    const twofaPanel = $("#twofa-panel");
    const twofaVerify = $("#twofa-verify");
    const twofaResend = $("#twofa-resend");
    const twofaTimerEl = $("#twofa-timer");
    const twofaBack = $("#twofa-back");

    function showTwofaStatus(msg, isErr) {
      twofaStatus.textContent = msg;
      twofaStatus.classList.toggle("err", !!isErr);
      twofaStatus.classList.toggle("ok", !isErr);
    }
    function startTwofaTimer(seconds) {
      let left = seconds;
      twofaResend.disabled = true;
      if (twofaTimer) clearInterval(twofaTimer);
      const tick = () => {
        if (left <= 0) { twofaTimerEl.textContent = ""; twofaResend.disabled = false; clearInterval(twofaTimer); return; }
        const m = Math.floor(left / 60), s = left % 60;
        twofaTimerEl.textContent = `Resend in ${m}:${String(s).padStart(2, "0")}`;
        left -= 1;
      };
      tick();
      twofaTimer = setInterval(tick, 1000);
    }
    function wireBoxes(boxes) {
      boxes.forEach((box, i) => {
        box.addEventListener("input", (e) => {
          const v = (e.target.value || "").replace(/\D/g, "").slice(0, 1);
          e.target.value = v;
          if (v) { e.target.classList.add("filled"); if (i < boxes.length - 1) boxes[i + 1].focus(); }
          else e.target.classList.remove("filled");
        });
        box.addEventListener("keydown", (e) => {
          if (e.key === "Backspace" && !box.value && i > 0) { boxes[i - 1].focus(); boxes[i - 1].value = ""; boxes[i - 1].classList.remove("filled"); }
        });
        box.addEventListener("paste", (e) => {
          e.preventDefault();
          const text = (e.clipboardData || window.clipboardData).getData("text").replace(/\D/g, "").slice(0, 6);
          text.split("").forEach((ch, idx) => { if (boxes[idx]) { boxes[idx].value = ch; boxes[idx].classList.add("filled"); } });
          const next = Math.min(text.length, 5); boxes[next].focus();
        });
      });
    }
    wireBoxes(twofaBoxes);

    function showLoginPanel() {
      loginForm.style.display = "";
      twofaPanel.style.display = "none";
      $("#forgot-panel").style.display = "none";
    }

    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(loginForm);
      loginError.style.display = "none";
      loginError.classList.remove("show");
      loginBtn.disabled = true;
      loginBtn.classList.add("loading");
      try {
        const r = await api("/auth/login", { method: "POST", body: { username: fd.get("username"), password: fd.get("password") } });
        if (r && r.requires_otp) {
          twofaUsername = String(fd.get("username") || "").trim();
          twofaPassword = String(fd.get("password") || "");
          loginForm.style.display = "none";
          twofaPanel.style.display = "";
          showTwofaStatus(r.message || "Code sent.", false);
          twofaBoxes.forEach((b) => { b.value = ""; b.classList.remove("filled"); });
          twofaBoxes[0].focus();
          startTwofaTimer(60);
        } else {
          await boot();
        }
      } catch (err) {
        loginError.textContent = err.message;
        loginError.style.display = "block";
        loginError.classList.add("show");
        card.classList.remove("shake");
        void card.offsetWidth;
        card.classList.add("shake");
      } finally {
        loginBtn.disabled = false;
        loginBtn.classList.remove("loading");
      }
    });

    twofaVerify.addEventListener("click", async () => {
      const code = twofaBoxes.map((b) => b.value || "").join("");
      if (code.length !== 6) { showTwofaStatus("Enter the 6-digit code.", true); return; }
      twofaVerify.disabled = true;
      twofaVerify.classList.add("loading");
      try {
        await api("/auth/2fa/verify", { method: "POST", body: { username: twofaUsername, code } });
        if (twofaTimer) clearInterval(twofaTimer);
        await boot();
      } catch (err) {
        showTwofaStatus(err.message, true);
        twofaBoxes.forEach((b) => { b.value = ""; b.classList.remove("filled"); });
        twofaBoxes[0].focus();
      } finally {
        twofaVerify.disabled = false;
        twofaVerify.classList.remove("loading");
      }
    });
    twofaResend.addEventListener("click", async () => {
      twofaResend.disabled = true;
      try {
        const r = await api("/auth/login", { method: "POST", body: { username: twofaUsername, password: twofaPassword } });
        if (r && r.requires_otp) {
          showTwofaStatus(r.message || "Code sent.", false);
          twofaBoxes.forEach((b) => { b.value = ""; b.classList.remove("filled"); });
          twofaBoxes[0].focus();
          startTwofaTimer(60);
        }
      } catch (err) {
        showTwofaStatus(err.message, true);
      }
    });
    twofaBack.addEventListener("click", () => { if (twofaTimer) clearInterval(twofaTimer); showLoginPanel(); });

    // forgot password
    const forgotLink = $("#forgot-link");
    const forgotPanel = $("#forgot-panel");
    const forgotUsername = $("#forgot-username");
    const forgotSend = $("#forgot-send");
    const forgotStep2 = $("#forgot-step2");
    const forgotBoxes = $$(".otp-box", $("#forgot-boxes"));
    const forgotNewPw = $("#forgot-newpw");
    const forgotStatus = $("#forgot-status");
    const forgotReset = $("#forgot-reset");
    const forgotBack = $("#forgot-back");
    wireBoxes(forgotBoxes);
    function showForgotStatus(msg, isErr) {
      forgotStatus.textContent = msg;
      forgotStatus.classList.toggle("err", !!isErr);
      forgotStatus.classList.toggle("ok", !isErr);
    }
    forgotLink.addEventListener("click", () => { loginForm.style.display = "none"; forgotPanel.style.display = ""; twofaPanel.style.display = "none"; });
    forgotBack.addEventListener("click", showLoginPanel);
    forgotSend.addEventListener("click", async () => {
      const u = (forgotUsername.value || "").trim();
      if (!u) { showForgotStatus("Enter your username or email.", true); return; }
      forgotSend.disabled = true;
      forgotSend.classList.add("loading");
      try {
        const r = await api("/auth/forgot/request", { method: "POST", body: { username: u } });
        forgotStep2.style.display = "";
        showForgotStatus(r.message || "Code sent.", false);
        forgotBoxes.forEach((b) => { b.value = ""; b.classList.remove("filled"); });
        forgotBoxes[0].focus();
      } catch (err) {
        showForgotStatus(err.message, true);
      } finally {
        forgotSend.disabled = false;
        forgotSend.classList.remove("loading");
      }
    });
    forgotReset.addEventListener("click", async () => {
      const u = (forgotUsername.value || "").trim();
      const code = forgotBoxes.map((b) => b.value || "").join("");
      const np = (forgotNewPw.value || "").trim();
      if (code.length !== 6) { showForgotStatus("Enter the 6-digit code.", true); return; }
      if (np.length < 6) { showForgotStatus("New password must be at least 6 characters.", true); return; }
      forgotReset.disabled = true;
      forgotReset.classList.add("loading");
      try {
        const r = await api("/auth/forgot/reset", { method: "POST", body: { username: u, code, new_password: np } });
        showForgotStatus(r.message || "Password reset.", false);
        setTimeout(() => showLoginPanel(), 1200);
      } catch (err) {
        showForgotStatus(err.message, true);
        forgotBoxes.forEach((b) => { b.value = ""; b.classList.remove("filled"); });
        forgotBoxes[0].focus();
      } finally {
        forgotReset.disabled = false;
        forgotReset.classList.remove("loading");
      }
    });
  }

  async function logout() {
    tabs.forEach((t) => {
      t.addEventListener("click", () => {
        tabs.forEach((x) => x.classList.remove("on"));
        t.classList.add("on");
        const which = t.dataset.tab;
        $$(".auth-panel", $("#root")).forEach((p) => {
          p.style.display = p.dataset.panel === which ? "" : "none";
        });
      });
    });

    const otpUser = $("#otp-username");
    const otpSend = $("#otp-send");
    const otpStep2 = $("#otp-step2");
    const otpBoxes = $$(".otp-box", $("#root"));
    const otpStatus = $("#otp-status");
    const otpVerify = $("#otp-verify");
    const otpResend = $("#otp-resend");
    const otpTimer = $("#otp-timer");
    let resendLeft = 0;
    let timerHandle = null;

    function showOtpError(msg) {
      otpStatus.textContent = msg;
      otpStatus.classList.add("err");
      otpStatus.classList.remove("ok");
      const card = $("#auth-card");
      card.classList.remove("shake");
      void card.offsetWidth;
      card.classList.add("shake");
    }
    function showOtpOk(msg) {
      otpStatus.textContent = msg;
      otpStatus.classList.remove("err");
      otpStatus.classList.add("ok");
    }
    function startResendTimer(seconds) {
      resendLeft = seconds;
      otpResend.disabled = true;
      if (timerHandle) clearInterval(timerHandle);
      const tick = () => {
        if (resendLeft <= 0) {
          otpTimer.textContent = "";
          otpResend.disabled = false;
          clearInterval(timerHandle);
          return;
        }
        const m = Math.floor(resendLeft / 60);
        const s = resendLeft % 60;
        otpTimer.textContent = `Resend in ${m}:${String(s).padStart(2, "0")}`;
        resendLeft -= 1;
      };
      tick();
      timerHandle = setInterval(tick, 1000);
    }

    async function requestOtp() {
      const username = (otpUser.value || "").trim();
      if (!username) { showOtpError("Enter your username or email."); return; }
      otpSend.disabled = true;
      otpSend.classList.add("loading");
      try {
        const r = await api("/auth/otp/request", { method: "POST", body: { username } });
        otpStep2.style.display = "";
        showOtpOk(r.message || "Code sent.");
        otpBoxes.forEach((b) => (b.value = ""));
        otpBoxes[0].focus();
        startResendTimer(60);
      } catch (err) {
        showOtpError(err.message);
      } finally {
        otpSend.disabled = false;
        otpSend.classList.remove("loading");
      }
    }
    otpSend.addEventListener("click", requestOtp);
    otpResend.addEventListener("click", requestOtp);

    // box input handling
    otpBoxes.forEach((box, i) => {
      box.addEventListener("input", (e) => {
        const v = (e.target.value || "").replace(/\D/g, "").slice(0, 1);
        e.target.value = v;
        if (v) {
          e.target.classList.add("filled");
          if (i < otpBoxes.length - 1) otpBoxes[i + 1].focus();
        } else {
          e.target.classList.remove("filled");
        }
      });
      box.addEventListener("keydown", (e) => {
        if (e.key === "Backspace" && !box.value && i > 0) {
          otpBoxes[i - 1].focus();
          otpBoxes[i - 1].value = "";
          otpBoxes[i - 1].classList.remove("filled");
        }
        if (e.key === "ArrowLeft" && i > 0) otpBoxes[i - 1].focus();
        if (e.key === "ArrowRight" && i < otpBoxes.length - 1) otpBoxes[i + 1].focus();
      });
      box.addEventListener("paste", (e) => {
        e.preventDefault();
        const text = (e.clipboardData || window.clipboardData).getData("text").replace(/\D/g, "").slice(0, 6);
        if (!text) return;
        text.split("").forEach((ch, idx) => {
          if (otpBoxes[idx]) {
            otpBoxes[idx].value = ch;
            otpBoxes[idx].classList.add("filled");
          }
        });
        const next = Math.min(text.length, 5);
        otpBoxes[next].focus();
      });
    });

    otpVerify.addEventListener("click", async () => {
      const username = (otpUser.value || "").trim();
      const code = otpBoxes.map((b) => b.value || "").join("");
      if (!username) { showOtpError("Enter your username or email."); return; }
      if (code.length !== 6) { showOtpError("Enter the 6-digit code."); return; }
      otpVerify.disabled = true;
      otpVerify.classList.add("loading");
      try {
        await api("/auth/otp/verify", { method: "POST", body: { username, code } });
        if (timerHandle) clearInterval(timerHandle);
        await boot();
      } catch (err) {
        showOtpError(err.message);
        otpBoxes.forEach((b) => { b.value = ""; b.classList.remove("filled"); });
        otpBoxes[0].focus();
      } finally {
        otpVerify.disabled = false;
        otpVerify.classList.remove("loading");
      }
    });
  }

  async function logout() {
    try {
      await api("/auth/logout", { method: "POST" });
    } catch {
      /* ignore */
    }
    state.me = null;
    state.caps = {};
    history.replaceState(null, "", "#/");
    await showLogin();
  }

  /* ------------------------------ shell ------------------------------- */
  const NAV = [
    { id: "dashboard", label: "Dashboard", icon: ic.grid, roles: ["owner", "reception", "trainer", "member", "auditor"] },
    { id: "members", label: "Members", memberLabel: "My Profile", icon: ic.users, roles: ["owner", "reception", "trainer", "member", "auditor"] },
    { id: "leads", label: "Leads", icon: ic.target, roles: ["owner", "reception"] },
    { id: "plans", label: "Plans", icon: ic.tag, roles: ["owner", "reception", "auditor"] },
    { id: "payments", label: "Payments", icon: ic.card, roles: ["owner", "reception", "member", "auditor"] },
    { id: "attendance", label: "Attendance", icon: ic.calendarCheck, roles: ["owner", "reception", "trainer", "member"] },
    { id: "training", label: "Training", memberLabel: "Classes & PT", icon: ic.dumbbell, roles: ["owner", "reception", "trainer", "member"] },
    { id: "challenges", label: "Challenges", icon: ic.trophy, roles: ["owner", "reception", "trainer", "member"] },
    { id: "coaching", label: "Coaching", memberLabel: "My Plans", icon: ic.clipboard, roles: ["owner", "reception", "trainer", "member"] },
    { id: "store", label: "Store", icon: ic.cart, roles: ["owner", "reception", "store", "member"] },
    { id: "insights", label: "Insights", icon: ic.chart, roles: ["owner", "auditor"] },
    { id: "settings", label: "Settings", icon: ic.settings, roles: ["owner"] },
    { id: "account", label: "Account", icon: ic.user, roles: ["owner", "reception", "trainer", "member", "store", "auditor"] },
  ];

  const isMember = () => state.me && state.me.role === "member";
  const allowedNav = () => NAV.filter((n) => state.me && n.roles.includes(state.me.role));

  /* Simple tiles for the dashboard: one click opens the page. */
  const MEMBER_TILES = {
    members: { title: "My QR Pass", sub: "Show your entry code", icon: ic.qr },
    coaching: { title: "My Plans", sub: "Workout and diet", icon: ic.clipboard },
    training: { title: "Classes & PT", sub: "Book a class or session", icon: ic.dumbbell },
    challenges: { title: "Challenges", sub: "Join and log progress", icon: ic.trophy },
    store: { title: "Store", sub: "Request products", icon: ic.cart },
    payments: { title: "My Payments", sub: "Receipts and history", icon: ic.card },
  };
  const tileLink = (href, icon, title, sub) =>
    `<a class="dash-tile" href="${href}"><span class="tile-icon">${icon}</span><span class="tile-text"><strong>${esc(title)}</strong><small>${esc(sub)}</small></span></a>`;
  const tileButton = (action, icon, title, sub) =>
    `<button type="button" class="dash-tile" data-tile-action="${action}"><span class="tile-icon">${icon}</span><span class="tile-text"><strong>${esc(title)}</strong><small>${esc(sub)}</small></span></button>`;

  function mountShell() {
    $("#root").innerHTML = `
      <div class="app">
        <div class="sidebar-overlay" id="sidebar-overlay"></div>
        <aside class="sidebar" id="sidebar">
          <a class="brand-logo-link" href="#/dashboard" aria-label="ABF — All Body Fitness home">
            <img src="/logo.png" alt="ABF — All Body Fitness" class="brand-logo" width="640" height="362" />
          </a>
          <nav class="nav" id="nav" aria-label="Main"></nav>
          <div class="sidebar-foot">
            <div class="foot-card">
              <div class="foot-title">${esc(state.gym.gym_name || "Gym ERP")}</div>
              <p>${esc(state.gym.tagline || "Members, payments, training and store in one place.")}</p>
            </div>
            <div class="user-chip">
              ${avatar(state.me.name)}
              <div class="user-meta">
                <div class="user-name">${esc(state.me.name)}</div>
                <div class="user-role">${esc(cap(state.me.role))}</div>
              </div>
            </div>
          </div>
        </aside>
        <div class="main">
          <header class="topbar" id="topbar"></header>
          <main id="page" class="page"></main>
        </div>
      </div>
      <div id="modal-root"></div>
      <div id="toast-root" class="toasts" aria-live="polite"></div>`;
  }

  function renderNav(page) {
    $("#nav").innerHTML = allowedNav()
      .map((n, i) => {
        const label = isMember() && n.memberLabel ? n.memberLabel : n.label;
        return `<a class="nav-item ${n.id === page ? "active" : ""}" href="#/${n.id}" style="animation-delay:${i * 30}ms"><span class="nav-icon">${n.icon}</span><span>${label}</span></a>`;
      })
      .join("");
  }

  function setTopbar(title, subtitle, actions = "") {
    $("#topbar").innerHTML = `
      <div class="topbar-title">
        <div class="topbar-eyebrow">${esc(subtitle)}</div>
        <h1>${esc(title)}</h1>
      </div>
      <div class="topbar-actions"><button type="button" class="icon-btn mobile-menu-btn" id="mobile-menu-btn" aria-label="Open menu" title="Menu">${ic.menu}</button>${actions}
        <div class="notif-wrap" id="notif-wrap">
          <button type="button" class="icon-btn bell-btn" id="bell-btn" title="Notifications" aria-label="Notifications">${ic.bell}<span class="bell-badge" id="bell-badge" hidden></span></button>
          <div class="notif-panel" id="notif-panel" hidden></div>
        </div>
        <button type="button" class="icon-btn" data-logout title="Sign out" aria-label="Sign out">${ic.logout}</button>
      </div>`;
    const menuBtn = $("#mobile-menu-btn");
    if (menuBtn) menuBtn.onclick = () => { document.getElementById("sidebar")?.classList.toggle("open"); document.getElementById("sidebar-overlay")?.classList.toggle("open"); };
    const overlay = $("#sidebar-overlay");
    if (overlay) overlay.onclick = () => { document.getElementById("sidebar")?.classList.remove("open"); overlay.classList.remove("open"); };
    const navEl = $("#nav");
    if (navEl) navEl.onclick = (e) => { if (e.target.closest(".nav-item")) { document.getElementById("sidebar")?.classList.remove("open"); document.getElementById("sidebar-overlay")?.classList.remove("open"); } };
    const btn = $("#bell-btn");
    const panel = $("#notif-panel");
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (panel.hasAttribute("hidden")) {
        panel.removeAttribute("hidden");
        btn.classList.add("active");
      } else {
        panel.setAttribute("hidden", "");
        btn.classList.remove("active");
      }
    });
    panel.addEventListener("click", (e) => {
      const item = e.target.closest("[data-notif-href]");
      if (!item) return;
      panel.setAttribute("hidden", "");
      btn.classList.remove("active");
      location.hash = item.dataset.notifHref;
    });
    refreshNotifications();
  }

  async function refreshNotifications() {
    if (!state.me || isMember()) return;
    let data;
    try {
      data = await api("/notifications");
    } catch {
      return;
    }
    state.notifications = data.items || [];
    const badge = $("#bell-badge");
    const panel = $("#notif-panel");
    if (!badge || !panel) return;
    if (state.notifications.length) {
      badge.textContent = state.notifications.length > 9 ? "9+" : String(state.notifications.length);
      badge.removeAttribute("hidden");
    } else {
      badge.setAttribute("hidden", "");
    }
    panel.innerHTML = state.notifications.length
      ? `<div class="notif-head">Notifications</div><div class="notif-list">${state.notifications
          .map(
            (n) => `<button type="button" class="notif-item" data-notif-href="${esc(n.href)}">
              <span class="notif-dot notif-${esc(n.kind)}"></span>
              <span class="notif-text"><span class="notif-title">${esc(n.title)}</span><span class="notif-sub">${esc(n.sub)}</span></span>
            </button>`,
          )
          .join("")}</div>`
      : `<div class="notif-head">Notifications</div><div class="notif-empty">All clear. Nothing needs your attention.</div>`;
  }

  const routes = {
    dashboard: renderDashboard,
    members: renderMembers,
    leads: renderLeads,
    plans: renderPlans,
    payments: renderPayments,
    attendance: renderAttendance,
    training: renderTraining,
    challenges: renderChallenges,
    coaching: renderCoaching,
    store: renderStore,
    insights: renderInsights,
    settings: renderSettings,
    account: renderAccount,
  };

  function currentRoute() {
    const h = (location.hash || "#/dashboard").replace(/^#\/?/, "").split("?")[0];
    const allowed = allowedNav().map((n) => n.id);
    if (allowed.includes(h)) return h;
    return allowed[0] || "dashboard";
  }

  async function render() {
    if (!state.me) return;
    const page = currentRoute();
    renderNav(page);
    document.body.classList.add("is-loading");
    const stage = $("#page");
    if (stage) {
      stage.style.animation = "none";
      void stage.offsetWidth;
      stage.style.animation = "";
    }
    try {
      await routes[page]();
      animateCounters();
    } catch (e) {
      const pageEl = $("#page");
      if (pageEl) {
        pageEl.innerHTML = `<div class="card"><div class="empty-state">${ic.calendar}<h3>Could not load this page</h3><p>${esc(e.message)}</p></div></div>`;
      }
      toast(e.message, "err");
    } finally {
      document.body.classList.remove("is-loading");
    }
  }

  /* ============================== DASHBOARD ============================ */
  function statCard(label, value, icon, sub) {
    return `<div class="card stat-card">
      <div class="stat-top"><span class="stat-label">${esc(label)}</span><span class="stat-icon">${icon}</span></div>
      <div class="stat-value">${value}</div>
      <div class="stat-sub">${sub}</div>
    </div>`;
  }

  function announcementList(items) {
    if (!items || !items.length) return "";
    return `<section class="card announce-card">
      <div class="card-head"><h3 class="card-title">Announcements</h3><span class="chip">Gym updates</span></div>
      <div class="announce-list">${items
        .map(
          (a) => `<div class="announce-item">
            <div class="announce-title">${esc(a.title)}</div>
            <div class="announce-body">${esc(a.body)}</div>
            <div class="announce-date">${fmtStamp(a.created_at)}</div>
          </div>`,
        )
        .join("")}</div>
    </section>`;
  }

  async function renderDashboard() {
    const [d, risks] = await Promise.all([api("/dashboard"), api("/waivers/high-risk").catch(() => [])]);
    if (d.scope === "member") return renderMemberDashboard(d);
    const actions = state.caps.manage_members
      ? `<button class="btn btn-primary" id="dash-new-member">${ic.plus} New Member</button>`
      : "";
    setTopbar("Dashboard", longDate(), actions);

    const navIds = allowedNav().map((n) => n.id);
    const tiles = [];
    if (state.caps.manage_members) tiles.push(tileButton("new-member", ic.plus, "New Member", "Add a member"));
    if (navIds.includes("members")) tiles.push(tileLink("#/members", ic.users, "Members", "Find, renew, edit"));
    if (navIds.includes("payments") && state.caps.manage_payments) tiles.push(tileLink("#/payments", ic.card, "Payments", "Record and receipts"));
    if (navIds.includes("attendance") && state.caps.manage_attendance) tiles.push(tileLink("#/attendance", ic.calendarCheck, "Check-In", "Manual or QR"));
    if (state.caps.manage_members) tiles.push(tileButton("wa-reminders", ic.chat, "WhatsApp Reminders", "Members due to renew"));
    if (navIds.includes("leads") && state.caps.manage_members) tiles.push(tileLink("#/leads", ic.target, "Leads", "Enquiries and follow-up"));
    if (navIds.includes("training")) tiles.push(tileLink("#/training", ic.dumbbell, "Training", "Classes and equipment"));
    if (navIds.includes("store")) tiles.push(tileLink("#/store", ic.cart, "Store", "Products and orders"));
    if (navIds.includes("insights")) tiles.push(tileLink("#/insights", ic.chart, "Insights", "Reports and advisor"));
    if (navIds.includes("settings")) tiles.push(tileLink("#/settings", ic.settings, "Settings", "Gym, staff, email"));

    const expiring = d.expiringSoon.length
      ? d.expiringSoon
          .map(
            (m) => `<div class="exp-row">
              ${avatar(m.name)}
              <div class="exp-info">
                <div class="exp-name">${esc(m.name)}</div>
                <div class="exp-sub">${esc(m.plan_name || "No plan")} · ${m.days_left === 0 ? "Expires today" : `${m.days_left} day${m.days_left === 1 ? "" : "s"} left`}</div>
              </div>
              <button class="btn btn-ghost btn-sm" data-renew="${m.id}">Renew</button>
            </div>`,
          )
          .join("")
      : `<div class="empty-mini">No memberships expire in the next 7 days.</div>`;

    const bdayGym = state.gym.gym_name || "the gym";
    const birthdaysHtml = (d.birthdays || []).length
      ? `<div class="exp-list">${d.birthdays
          .map(
            (m) => `<div class="exp-row">
              <span class="bday-icon">${ic.gift}</span>
              <div class="exp-info">
                <div class="exp-name">${esc(m.name)}</div>
                <div class="exp-sub">${m.in_days === 0 ? "Birthday today" : m.in_days === 1 ? "Birthday tomorrow" : `Birthday in ${m.in_days} days`} · ${bdayLabel(m.dob)}</div>
              </div>
              ${m.phone ? `<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="${esc(waLink(m.phone, `Happy birthday ${m.name}! Wishing you a fit and healthy year ahead from everyone at ${bdayGym}.`))}">Wish</a>` : ""}
            </div>`,
          )
          .join("")}</div>`
      : `<div class="empty-mini">No birthdays in the next 14 days. Add a date of birth when you edit a member.</div>`;

    const riskHtml = (risks || []).length
      ? `<div class="exp-list">${risks.map((r) => `<div class="exp-row">
          ${avatar(r.member_name)}
          <div class="exp-info">
            <div class="exp-name">${esc(r.member_name)}</div>
            <div class="exp-sub">${esc((r.risk_flags || "").replace(/,/g, ", ")) || "High risk"}${r.member_phone ? " · " + esc(r.member_phone) : ""}</div>
          </div>
          <button class="btn btn-ghost btn-sm" data-waiver="${r.member_id}">View</button>
        </div>`).join("")}</div>`
      : `<div class="empty-mini">No high-risk members. All PAR-Q waivers are clear.</div>`;

    const atRiskHtml = (d.atRisk || []).length
      ? `<div class="exp-list">${(d.atRisk || []).map((m) => `<div class="exp-row">
          ${avatar(m.name)}
          <div class="exp-info">
            <div class="exp-name">${esc(m.name)}</div>
            <div class="exp-sub">${esc(m.plan_name || "No plan")} · retention ${m.score}/100${m.phone ? " · " + esc(m.phone) : ""}</div>
          </div>
          <button class="btn btn-ghost btn-sm" data-member="${m.id}">Open</button>
        </div>`).join("")}</div>`
      : `<div class="empty-mini">No at-risk members. Retention looks healthy.</div>`;

    const recent = d.recentPayments.length
      ? `<div class="table-wrap"><table class="table">
          <thead><tr><th>Invoice</th><th>Member</th><th>Date</th><th>Method</th><th class="ta-right">Amount</th></tr></thead>
          <tbody>${d.recentPayments
            .map(
              (p) => `<tr>
                <td><span class="invoice-no">${esc(p.invoice_no)}</span></td>
                <td><div class="member-cell">${avatar(p.member_name)}<span class="cell-name">${esc(p.member_name)}</span></div></td>
                <td class="nowrap">${fmtDate(p.date)}</td>
                <td><span class="chip">${esc(p.method)}</span></td>
                <td class="ta-right amount-cell">${fmtMoney(p.amount)}</td>
              </tr>`,
            )
            .join("")}</tbody>
        </table></div>`
      : `<div class="empty-mini">No payments recorded yet.</div>`;

    $("#page").innerHTML = `
      <section class="stats-grid">
        ${statCard("Active Members", d.activeMembers, ic.users, `${d.totalMembers} total · <strong>${d.newThisMonth} new</strong> this month`)}
        ${statCard("Revenue This Month", fmtMoney(d.revenueThisMonth), ic.money, `Today: ${fmtMoney(d.revenueToday)}`)}
        ${statCard("Check-Ins Today", d.checkinsToday, ic.clock, `${d.insideNow} inside the gym now`)}
        ${statCard("Expiring Soon", d.expiringSoon.length, ic.calendar, `Memberships ending in <strong>7 days</strong>`)}
        ${statCard("Forecast Next Month", fmtMoney(d.forecastNextMonth || 0), ic.trend, "AI trend estimate")}
      </section>

      <section class="card" id="dash-tiles">
        <div class="card-head"><h3 class="card-title">Quick Actions</h3><span class="chip">One click to open</span></div>
        <div class="tile-grid">${tiles.join("")}</div>
      </section>

      <section class="grid-2">
        <div class="card">
          <div class="card-head"><h3 class="card-title">Revenue — Last 6 Months</h3><span class="chip">Payments</span></div>
          ${chartBars(d.monthly)}
        </div>
        <div class="card">
          <div class="card-head"><h3 class="card-title">Renewals Due</h3><a class="card-link" href="#/members">All members</a></div>
          <div class="exp-list" id="expiring-list">${expiring}</div>
        </div>
      </section>

      <section class="card" id="birthday-card">
        <div class="card-head"><h3 class="card-title">Upcoming Birthdays</h3><span class="chip">Next 14 days${d.birthdaysToday ? ` · ${d.birthdaysToday} today` : ""}</span></div>
        ${birthdaysHtml}
      </section>

      ${
        d.lowStock > 0
          ? `<div class="alert-strip"><span class="pill pill-expiring">Low stock</span> ${d.lowStock} product${d.lowStock === 1 ? "" : "s"} in the store ${d.lowStock === 1 ? "is" : "are"} at 5 units or less. <a class="card-link" href="#/store">Open store</a></div>`
          : ""
      }

      <section class="card">
        <div class="card-head"><h3 class="card-title">High-Risk Members</h3><span class="chip chip-bad">${(risks || []).length} flagged</span></div>
        ${riskHtml}
      </section>

      <section class="card">
        <div class="card-head"><h3 class="card-title">At-Risk Members</h3><span class="chip">${(d.atRisk || []).length} flagged</span></div>
        ${atRiskHtml}
      </section>

      <section class="card">
        <div class="card-head"><h3 class="card-title">Recent Payments</h3><a class="card-link" href="#/payments">View all</a></div>
        ${recent}
      </section>

      ${announcementList(d.announcements)}`;

    const newBtn = $("#dash-new-member");
    if (newBtn) newBtn.addEventListener("click", () => openMemberModal());
    const tilesEl = $("#dash-tiles");
    if (tilesEl)
      tilesEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-tile-action]");
        if (!btn) return;
        if (btn.dataset.tileAction === "new-member") openMemberModal();
        else if (btn.dataset.tileAction === "wa-reminders") openWhatsAppDueModal();
      });
    $("#expiring-list").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-renew]");
      if (!btn) return;
      const m = d.expiringSoon.find((x) => x.id === Number(btn.dataset.renew));
      if (m) openRenewModal(m);
    });
  }

  function renderMemberDashboard(d) {
    setTopbar("My Dashboard", longDate(), "");
    const m = d.member;
    if (!m) {
      $("#page").innerHTML = `<div class="card"><div class="empty-state">${ic.users}<h3>No member record linked</h3><p>Ask the gym owner to link your login to your membership.</p></div></div>${announcementList(d.announcements)}`;
      return;
    }
    const recent = d.recentPayments.length
      ? `<div class="table-wrap"><table class="table">
          <thead><tr><th>Invoice</th><th>Date</th><th>Method</th><th>Note</th><th class="ta-right">Amount</th></tr></thead>
          <tbody>${d.recentPayments
            .map(
              (p) => `<tr>
                <td><span class="invoice-no">${esc(p.invoice_no)}</span></td>
                <td class="nowrap">${fmtDate(p.date)}</td>
                <td><span class="chip">${esc(p.method)}</span></td>
                <td><span class="muted">${esc(p.note || "—")}</span></td>
                <td class="ta-right amount-cell">${fmtMoney(p.amount)}</td>
              </tr>`,
            )
            .join("")}</tbody>
        </table></div>`
      : `<div class="empty-mini">No payments yet.</div>`;

    $("#page").innerHTML = `
      <section class="stats-grid">
        ${statCard("My Plan", esc(m.plan_name || "No plan"), ic.tag, m.plan_months ? `${m.plan_months} month${m.plan_months === 1 ? "" : "s"}` : "—")}
        ${statCard("Membership Status", memberPill(m), ic.calendar, `Expires ${fmtDate(m.expiry_date)} · ${expiryNote(m)}`)}
        ${statCard("Total Paid", fmtMoney(d.totalPaid), ic.money, `Visits this month: ${d.visitsThisMonth}`)}
        ${statCard("My Plans", `${d.workouts + d.diets}`, ic.clipboard, `${d.workouts} workout · ${d.diets} diet`)}
      </section>
      <section class="card">
        <div class="card-head"><h3 class="card-title">Quick Actions</h3><span class="chip">One click to open</span></div>
        <div class="tile-grid">${allowedNav()
          .filter((n) => MEMBER_TILES[n.id])
          .map((n) => tileLink(`#/${n.id}`, MEMBER_TILES[n.id].icon, MEMBER_TILES[n.id].title, MEMBER_TILES[n.id].sub))
          .join("")}</div>
      </section>
      ${
        d.balance > 0
          ? `<div class="alert-strip"><span class="pill pill-expired">Pending due</span> You have a pending balance of <strong>${fmtMoney(d.balance)}</strong>. Please pay at the front desk.</div>`
          : ""
      }
      <section class="card referral-card">
        <div class="card-head"><h3 class="card-title">Refer a Friend</h3><span class="chip">Earn rewards</span></div>
        <p class="muted">Share your code. When a friend joins, tell the front desk your code so you get your reward.</p>
        <div class="referral-code-row">
          <span class="referral-code">${esc(d.referral_code || "—")}</span>
          <button type="button" class="btn btn-ghost btn-sm" id="copy-referral">${ic.clipboard} Copy Code</button>
        </div>
      </section>
      <section class="card" id="feedback-card">
        <div class="card-head"><h3 class="card-title">Share Feedback</h3><span class="chip">Rate your gym</span></div>
        ${(d.feedback || []).length ? `<div class="feedback-list">${d.feedback.map((f) => `<div class="feedback-item"><div><span class="stars">${"★".repeat(Number(f.rating) || 0)}</span><span class="muted"> · ${fmtStamp(f.created_at)}</span></div>${f.comment ? `<div>${esc(f.comment)}</div>` : ""}</div>`).join("")}</div>` : `<p class="muted">Tell us how we are doing. Your feedback goes to the gym owner.</p>`}
        <form id="feedback-form" class="form">
          <input type="hidden" name="rating" value="5" />
          <div class="star-row" role="group" aria-label="Star rating">
            ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="star-btn star-on" data-star="${n}" aria-label="${n} star${n === 1 ? "" : "s"}">${ic.star}</button>`).join("")}
          </div>
          <label class="field"><span>Comment (optional)</span><textarea class="input" name="comment" rows="2" maxlength="500" placeholder="What do you like? What can we improve?"></textarea></label>
          <div class="modal-actions"><button type="submit" class="btn btn-primary">Send Feedback</button></div>
        </form>
      </section>
      <section class="card">
        <div class="card-head"><h3 class="card-title">My Recent Payments</h3></div>
        ${recent}
      </section>
      ${announcementList(d.announcements)}`;
    const copyBtn = $("#copy-referral");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(d.referral_code || "");
          toast("Referral code copied.");
        } catch {
          toast(`Your referral code is ${d.referral_code}`, "ok");
        }
      });
    }
    const starRow = $(".star-row");
    if (starRow) {
      const setStars = (n) => {
        $$(".star-btn", starRow).forEach((b) => b.classList.toggle("star-on", Number(b.dataset.star) <= n));
        const input = $('#feedback-form input[name="rating"]');
        if (input) input.value = String(n);
      };
      starRow.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-star]");
        if (btn) setStars(Number(btn.dataset.star));
      });
      const fbForm = $("#feedback-form");
      fbForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(fbForm);
        try {
          await api("/feedback", {
            method: "POST",
            body: { rating: Number(fd.get("rating")), comment: String(fd.get("comment") || "").trim() },
          });
          toast("Thank you for your feedback.");
          await render();
        } catch (err) {
          toast(err.message, "err");
        }
      });
    }
  }

  /* =============================== LEADS ============================== */
  const LEAD_STATUS = [
    { value: "new", label: "New" },
    { value: "contacted", label: "Contacted" },
    { value: "trial", label: "Trial" },
    { value: "joined", label: "Joined" },
    { value: "lost", label: "Lost" },
  ];
  const LEAD_SOURCES = ["Walk-in", "Referral", "Instagram", "Facebook", "Google", "WhatsApp", "Other"];

  async function renderLeads() {
    const canManage = !!state.caps.manage_members;
    setTopbar(
      "Leads",
      longDate(),
      canManage ? `<button class="btn btn-ghost" id="add-visitor">${ic.plus} Log Visitor</button><button class="btn btn-primary" id="add-lead">${ic.plus} Add Lead</button>` : "",
    );
    const [rows, visitors] = await Promise.all([api("/leads"), api("/visitors")]);
    state.leads = rows;
    state.visitors = visitors;
    const t = todayISO();
    const open = rows.filter((l) => l.status !== "joined" && l.status !== "lost");
    const counts = {
      new: rows.filter((l) => l.status === "new").length,
      due: open.filter((l) => l.follow_up && l.follow_up <= t).length,
      trial: rows.filter((l) => l.status === "trial").length,
      joined: rows.filter((l) => l.status === "joined").length,
    };
    const filter = state.leadFilter || "all";
    const visible =
      filter === "all"
        ? rows
        : filter === "due"
          ? open.filter((l) => l.follow_up && l.follow_up <= t)
          : rows.filter((l) => l.status === filter);

    const filters = [
      { v: "all", l: `All (${rows.length})` },
      ...LEAD_STATUS.map((s) => ({ v: s.value, l: `${s.label} (${rows.filter((l) => l.status === s.value).length})` })),
      { v: "due", l: `Due (${counts.due})` },
    ];

    const tableHtml = visible.length
      ? `<div class="table-wrap"><table class="table">
          <thead><tr><th>Lead</th><th>Goal</th><th>Source</th><th>Status</th><th>Follow-Up</th><th class="ta-right">Actions</th></tr></thead>
          <tbody>${visible
            .map((l) => {
              const isOpen = l.status !== "joined" && l.status !== "lost";
              const overdue = l.follow_up && l.follow_up < t && isOpen;
              return `<tr>
                <td><div class="member-cell">${avatar(l.name)}<div><div class="cell-name">${esc(l.name)}</div><div class="cell-sub">${esc(l.phone || "No phone")}</div></div></div></td>
                <td>${esc(goalLabel(l.goal))}</td>
                <td>${l.source ? `<span class="chip">${esc(l.source)}</span>` : `<span class="muted">—</span>`}</td>
                <td>${pill(l.status, LEAD_STATUS.find((s) => s.value === l.status)?.label || cap(l.status))}</td>
                <td class="nowrap">${l.follow_up ? `<div>${fmtDate(l.follow_up)}</div>${overdue ? `<div class="cell-sub neg">Overdue</div>` : l.follow_up === t && isOpen ? `<div class="cell-sub warn">Today</div>` : ""}` : `<span class="muted">—</span>`}</td>
                <td class="ta-right"><div class="row-actions">
                  ${canManage && isOpen ? `<button class="btn btn-primary btn-sm" data-convert="${l.id}">Convert</button>` : ""}
                  ${l.phone ? `<a class="icon-btn" href="tel:${esc(String(l.phone).replace(/\s+/g, ""))}" title="Call ${esc(l.name)}" aria-label="Call ${esc(l.name)}">${ic.phone}</a>` : ""}
                  ${canManage ? `<button class="icon-btn" data-edit-lead="${l.id}" title="Edit lead" aria-label="Edit lead">${ic.edit}</button><button class="icon-btn danger" data-del-lead="${l.id}" title="Delete lead" aria-label="Delete lead">${ic.trash}</button>` : ""}
                </div></td>
              </tr>`;
            })
            .join("")}</tbody>
        </table></div>`
      : `<div class="empty-state">${ic.target}<h3>No leads here</h3><p>Add an enquiry when someone asks about the gym. Follow up, then convert them to a member.</p>${canManage ? `<button class="btn btn-primary" id="empty-add-lead">${ic.plus} Add Lead</button>` : ""}</div>`;

    const visitorRows = visitors.length
      ? visitors
          .slice(0, 12)
          .map(
            (v) => `<tr>
              <td><div class="member-cell">${avatar(v.name)}<div><div class="cell-name">${esc(v.name)}</div><div class="cell-sub">${esc(v.phone || "No phone")}</div></div></div></td>
              <td>${esc(v.purpose || "—")}</td>
              <td class="nowrap">${fmtDate(v.visit_date)} <span class="muted">${esc(v.in_time || "")}${v.out_time ? " – " + esc(v.out_time) : ""}</span></td>
              <td>${v.status === "in" ? pill("active", "In gym") : pill("inactive", "Left")}</td>
              <td class="ta-right"><div class="row-actions">
                ${v.status === "in" ? `<button class="btn btn-ghost btn-sm" data-visitor-out="${v.id}">Mark out</button>` : ""}
                ${canManage ? `<button class="icon-btn danger" data-del-visitor="${v.id}" title="Delete visitor" aria-label="Delete visitor">${ic.trash}</button>` : ""}
              </div></td>
            </tr>`,
          )
          .join("")
      : `<tr><td colspan="5"><div class="empty-mini">No visitors logged yet.</div></td></tr>`;

    $("#page").innerHTML = `
      <section class="stats-grid">
        ${statCard("New Enquiries", counts.new, ic.bell, "Waiting for a first call")}
        ${statCard("Follow-Ups Due", counts.due, ic.clock, "Open leads due today or overdue")}
        ${statCard("On Trial", counts.trial, ic.activity, "Trying the gym now")}
        ${statCard("Joined", counts.joined, ic.check, "Converted to members")}
      </section>
      <section class="card" id="leads-card">
        <div class="toolbar">
          <div class="chip-row">${filters.map((f) => `<button type="button" class="chip filter-chip ${filter === f.v ? "on" : ""}" data-lead-filter="${f.v}">${esc(f.l)}</button>`).join("")}</div>
          <div class="toolbar-info"><strong>${rows.length}</strong> lead${rows.length === 1 ? "" : "s"}</div>
        </div>
        <div id="leads-table">${tableHtml}</div>
      </section>
      <section class="card" id="visitors-card">
        <div class="card-head"><h3 class="card-title">Visitor Log</h3><span class="chip">${visitors.filter((v) => v.status === "in").length} inside now</span></div>
        <div class="table-wrap"><table class="table">
          <thead><tr><th>Visitor</th><th>Purpose</th><th>Visit</th><th>Status</th><th class="ta-right">Actions</th></tr></thead>
          <tbody>${visitorRows}</tbody>
        </table></div>
      </section>`;

    const addBtn = $("#add-lead");
    if (addBtn) addBtn.addEventListener("click", () => openLeadModal());
    const addVisitorBtn = $("#add-visitor");
    if (addVisitorBtn) addVisitorBtn.addEventListener("click", openVisitorModal);
    $("#visitors-card").addEventListener("click", async (e) => {
      const out = e.target.closest("[data-visitor-out]");
      const del = e.target.closest("[data-del-visitor]");
      try {
        if (out) {
          await api(`/visitors/${out.dataset.visitorOut}/out`, { method: "POST" });
          toast("Visitor marked out.");
          await render();
        } else if (del) {
          const v = visitors.find((x) => x.id === Number(del.dataset.delVisitor));
          if (!v) return;
          confirmModal({
            title: "Delete Visitor",
            message: `Delete visitor entry <strong>${esc(v.name)}</strong>?`,
            confirmLabel: "Delete Visitor",
            onConfirm: async () => {
              await api(`/visitors/${v.id}`, { method: "DELETE" });
              closeModal();
              toast("Visitor deleted.");
              await render();
            },
          });
        }
      } catch (err) {
        toast(err.message, "err");
      }
    });
    const findLead = (id) => rows.find((l) => l.id === Number(id));
    $("#leads-card").addEventListener("click", (e) => {
      const f = e.target.closest("[data-lead-filter]");
      if (f) {
        state.leadFilter = f.dataset.leadFilter;
        render();
        return;
      }
      const conv = e.target.closest("[data-convert]");
      const edit = e.target.closest("[data-edit-lead]");
      const del = e.target.closest("[data-del-lead]");
      if (conv) {
        const l = findLead(conv.dataset.convert);
        if (l) openMemberModal(null, l);
      } else if (edit) {
        const l = findLead(edit.dataset.editLead);
        if (l) openLeadModal(l);
      } else if (del) {
        const l = findLead(del.dataset.delLead);
        if (l) {
          confirmModal({
            title: "Delete Lead",
            message: `Delete lead <strong>${esc(l.name)}</strong>?`,
            confirmLabel: "Delete Lead",
            onConfirm: async () => {
              await api(`/leads/${l.id}`, { method: "DELETE" });
              closeModal();
              toast("Lead deleted.");
              await render();
            },
          });
        }
      } else if (e.target.closest("#empty-add-lead")) {
        openLeadModal();
      }
    });
  }

  function openVisitorModal() {
    const modal = openModal({
      title: "Log Visitor",
      subtitle: "Walk-in visitor at the gym",
      body: `<form id="visitor-form" class="form">
        <div class="form-row">
          <label class="field"><span>Name *</span><input class="input" name="name" required placeholder="e.g. Kiran Pawar" /></label>
          <label class="field"><span>Phone</span><input class="input" name="phone" placeholder="Optional" /></label>
        </div>
        <div class="form-row">
          <label class="field"><span>Purpose</span>
            <select class="input select" name="purpose">${["Gym visit", "Trial workout", "Enquiry", "Meeting", "Other"].map((p) => `<option>${p}</option>`).join("")}</select>
          </label>
          <label class="field"><span>Date *</span><input class="input" type="date" name="visit_date" required value="${todayISO()}" /></label>
        </div>
        <label class="field"><span>Notes</span><input class="input" name="notes" placeholder="Optional" /></label>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">${ic.plus} Log Visitor</button></div>
      </form>`,
    });
    const form = $("#visitor-form", modal);
    $("[data-cancel]", form).addEventListener("click", closeModal);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      try {
        await api("/visitors", {
          method: "POST",
          body: {
            name: String(fd.get("name") || "").trim(),
            phone: String(fd.get("phone") || "").trim(),
            purpose: String(fd.get("purpose") || "Gym visit"),
            visit_date: String(fd.get("visit_date") || ""),
            notes: String(fd.get("notes") || "").trim(),
          },
        });
        closeModal();
        toast("Visitor logged.");
        await render();
      } catch (err) {
        toast(err.message, "err");
      }
    });
  }

  function openLeadModal(lead = null) {
    const isEdit = !!lead;
    const modal = openModal({
      title: isEdit ? "Edit Lead" : "Add Lead",
      subtitle: "New gym enquiry",
      body: `<form id="lead-form" class="form">
        <div class="form-row">
          <label class="field"><span>Full name *</span><input class="input" name="name" required value="${esc(lead?.name || "")}" placeholder="e.g. Nikhil Joshi" /></label>
          <label class="field"><span>Phone</span><input class="input" name="phone" value="${esc(lead?.phone || "")}" placeholder="e.g. 98230 44556" /></label>
        </div>
        <div class="form-row">
          <label class="field"><span>Goal</span><select class="input select" name="goal">${options(GOALS, lead?.goal || "general_fitness")}</select></label>
          <label class="field"><span>Source</span><select class="input select" name="source">${options(LEAD_SOURCES.map((s) => ({ value: s, label: s })), lead?.source || "Walk-in")}</select></label>
        </div>
        <div class="form-row">
          <label class="field"><span>Status</span><select class="input select" name="status">${options(LEAD_STATUS, lead?.status || "new")}</select></label>
          <label class="field"><span>Follow-up date</span><input class="input" type="date" name="follow_up" value="${esc(lead?.follow_up || "")}" /></label>
        </div>
        <label class="field"><span>Notes</span><textarea class="input" name="notes" rows="2" placeholder="Optional">${esc(lead?.notes || "")}</textarea></label>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" data-cancel>Cancel</button>
          <button type="submit" class="btn btn-primary">${isEdit ? "Save Changes" : "Add Lead"}</button>
        </div>
      </form>`,
    });
    const form = $("#lead-form", modal);
    $("[data-cancel]", form).addEventListener("click", closeModal);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const payload = {
        name: String(fd.get("name") || "").trim(),
        phone: String(fd.get("phone") || "").trim(),
        goal: String(fd.get("goal") || "general_fitness"),
        source: String(fd.get("source") || ""),
        status: String(fd.get("status") || "new"),
        follow_up: String(fd.get("follow_up") || ""),
        notes: String(fd.get("notes") || "").trim(),
      };
      try {
        if (isEdit) await api(`/leads/${lead.id}`, { method: "PUT", body: payload });
        else await api("/leads", { method: "POST", body: payload });
        closeModal();
        toast(isEdit ? "Lead updated." : "Lead added.");
        await render();
      } catch (err) {
        toast(err.message, "err");
      }
    });
  }

  /* ================================ PLANS ============================== */
  async function renderPlans() {
    setTopbar("Plans", longDate(), state.caps.manage_plans ? `<button class="btn btn-primary" id="add-plan">${ic.plus} Add Plan</button>` : "");
    const plans = await api("/plans");
    state.plansPage = plans;
    const canCoupons = !!state.caps.manage_plans || !!state.caps.manage_payments;
    const coupons = canCoupons ? await api("/coupons").catch(() => []) : [];
    const empty = `<div class="card"><div class="empty-state">${ic.tag}<h3>No plans yet</h3><p>Create a membership plan, such as Monthly or Annual, to start adding members.</p>${state.caps.manage_plans ? `<button class="btn btn-primary" id="empty-add-plan">${ic.plus} Add Plan</button>` : ""}</div></div>`;

    const plansHtml = plans.length
      ? `<div class="plans-grid">${plans
          .map(
            (p) => `<article class="card plan-card ${p.active ? "" : "inactive"}">
              <div class="plan-top">
                <span class="stat-icon">${ic.tag}</span>
                ${p.active ? "" : pill("hidden", "Hidden")}
              </div>
              <h3 class="plan-name">${esc(p.name)}</h3>
              <div class="plan-price">${fmtMoney(p.price)}</div>
              <div class="plan-dur">${p.duration_months} month${p.duration_months === 1 ? "" : "s"} · ${fmtMoney(Math.round(p.price / p.duration_months))} / month</div>
              <p class="plan-desc">${esc(p.description || "No description.")}</p>
              <div class="plan-foot">
                <span class="plan-count">${p.member_count} member${p.member_count === 1 ? "" : "s"}</span>
                ${
                  state.caps.manage_plans
                    ? `<div class="row-actions">
                        <button class="icon-btn" data-edit="${p.id}" title="Edit plan" aria-label="Edit plan">${ic.edit}</button>
                        <button class="icon-btn danger" data-del="${p.id}" title="Delete plan" aria-label="Delete plan">${ic.trash}</button>
                      </div>`
                    : ""
                }
              </div>
            </article>`,
          )
          .join("")}</div>`
      : empty;

    const couponsHtml = canCoupons
      ? `<section class="card" id="coupons-card" style="margin-top:18px">
          <div class="card-head"><h3 class="card-title">Discount Codes</h3>${state.caps.manage_plans ? `<button class="btn btn-primary btn-sm" id="add-coupon">${ic.plus} Add Code</button>` : ""}</div>
          ${
            coupons.length
              ? `<div class="table-wrap"><table class="table">
                  <thead><tr><th>Code</th><th>Discount</th><th>Expires</th><th>Used</th><th>Status</th>${state.caps.manage_plans ? `<th class="ta-right"></th>` : ""}</tr></thead>
                  <tbody>${coupons
                    .map(
                      (c) => `<tr>
                        <td><span class="invoice-no">${esc(c.code)}</span></td>
                        <td>${c.type === "percent" ? `${esc(c.value)}% off` : `${fmtMoney(c.value)} off`}</td>
                        <td class="nowrap">${c.expires_on ? fmtDate(c.expires_on) : `<span class="muted">No expiry</span>`}</td>
                        <td>${c.used_count} time${Number(c.used_count) === 1 ? "" : "s"}</td>
                        <td>${c.active ? pill("active", "Active") : pill("inactive", "Off")}</td>
                        ${state.caps.manage_plans ? `<td class="ta-right"><button class="icon-btn danger" data-del-coupon="${c.id}" title="Delete code">${ic.trash}</button></td>` : ""}
                      </tr>`,
                    )
                    .join("")}</tbody>
                </table></div>`
              : `<div class="empty-mini">No discount codes. Add one and use it when you add or renew a member.</div>`
          }
        </section>`
      : "";
    $("#page").innerHTML = plansHtml + couponsHtml;

    const addCoupon = $("#add-coupon");
    if (addCoupon) addCoupon.addEventListener("click", () => openCouponModal());
    const couponsCard = $("#coupons-card");
    if (couponsCard) {
      couponsCard.addEventListener("click", (e) => {
        const del = e.target.closest("[data-del-coupon]");
        if (!del) return;
        const c = coupons.find((x) => x.id === Number(del.dataset.delCoupon));
        if (!c) return;
        confirmModal({
          title: "Delete Discount Code",
          message: `Delete code <strong>${esc(c.code)}</strong>?`,
          confirmLabel: "Delete Code",
          onConfirm: async () => {
            await api(`/coupons/${c.id}`, { method: "DELETE" });
            closeModal();
            toast("Discount code deleted.");
            await render();
          },
        });
      });
    }

    const addBtn = $("#add-plan") || $("#empty-add-plan");
    if (addBtn) addBtn.addEventListener("click", () => openPlanModal());
    const grid = $(".plans-grid") || $("#page");
    grid.addEventListener("click", (e) => {
      const edit = e.target.closest("[data-edit]");
      const del = e.target.closest("[data-del]");
      if (edit) {
        const p = state.plansPage.find((x) => x.id === Number(edit.dataset.edit));
        if (p) openPlanModal(p);
      }
      if (del) {
        const p = state.plansPage.find((x) => x.id === Number(del.dataset.del));
        if (p) {
          confirmModal({
            title: "Delete Plan",
            message: `<strong>${esc(p.name)}</strong> — ${p.member_count ? `${p.member_count} member${p.member_count === 1 ? "" : "s"} use this plan. Their records stay, but they will have no plan until you set a new one.` : "This cannot be undone."}`,
            confirmLabel: "Delete Plan",
            onConfirm: async () => {
              await api(`/plans/${p.id}`, { method: "DELETE" });
              closeModal();
              toast("Plan deleted.");
              await render();
            },
          });
        }
      }
    });
  }

  function openCouponModal() {
    const modal = openModal({
      title: "Add Discount Code",
      subtitle: "Use it when you add or renew a member",
      body: `<form id="coupon-form" class="form">
        <div class="form-row">
          <label class="field"><span>Code *</span><input class="input" name="code" required placeholder="e.g. ABF10" maxlength="20" style="text-transform:uppercase" /></label>
          <label class="field"><span>Type *</span><select class="input select" name="type"><option value="percent">Percent off (%)</option><option value="flat">Flat amount off (₹)</option></select></label>
        </div>
        <div class="form-row">
          <label class="field"><span>Value *</span><input class="input" type="number" name="value" min="1" step="1" required placeholder="10" /></label>
          <label class="field"><span>Expires on</span><input class="input" type="date" name="expires_on" /></label>
        </div>
        <label class="check"><input type="checkbox" name="active" checked /><span>Code is active</span></label>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">Add Code</button></div>
      </form>`,
    });
    const form = $("#coupon-form", modal);
    $("[data-cancel]", form).addEventListener("click", closeModal);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      try {
        await api("/coupons", {
          method: "POST",
          body: {
            code: String(fd.get("code") || "").trim().toUpperCase(),
            type: String(fd.get("type") || "percent"),
            value: Number(fd.get("value")),
            expires_on: String(fd.get("expires_on") || ""),
            active: fd.get("active") === "on",
          },
        });
        closeModal();
        toast("Discount code added.");
        await render();
      } catch (err) {
        toast(err.message, "err");
      }
    });
  }

  function openPlanModal(plan = null) {
    const isEdit = !!plan;
    const body = `
      <form id="plan-form" class="form">
        <label class="field"><span>Plan name *</span><input class="input" name="name" required placeholder="e.g. Monthly" value="${esc(plan?.name || "")}" /></label>
        <div class="form-row">
          <label class="field"><span>Duration (months) *</span><input class="input" type="number" name="duration_months" min="1" max="120" step="1" required value="${plan?.duration_months ?? 1}" /></label>
          <label class="field"><span>Price (₹) *</span><input class="input" type="number" name="price" min="0" step="1" required placeholder="1500" value="${plan?.price ?? ""}" /></label>
        </div>
        <label class="field"><span>Description</span><textarea class="input" name="description" rows="2" placeholder="What does this plan include?">${esc(plan?.description || "")}</textarea></label>
        <label class="check"><input type="checkbox" name="active" ${!plan || plan.active ? "checked" : ""} /><span>Available for new members</span></label>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" data-cancel>Cancel</button>
          <button type="submit" class="btn btn-primary">${isEdit ? "Save Changes" : "Create Plan"}</button>
        </div>
      </form>`;
    const modal = openModal({ title: isEdit ? "Edit Plan" : "New Plan", subtitle: "Membership pricing", body });
    const form = $("#plan-form", modal);
    $("[data-cancel]", form).addEventListener("click", closeModal);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const payload = {
        name: String(fd.get("name") || "").trim(),
        duration_months: Number(fd.get("duration_months")),
        price: Number(fd.get("price")),
        description: String(fd.get("description") || "").trim(),
        active: fd.get("active") === "on",
      };
      try {
        if (isEdit) await api(`/plans/${plan.id}`, { method: "PUT", body: payload });
        else await api("/plans", { method: "POST", body: payload });
        closeModal();
        toast(isEdit ? "Plan updated." : "Plan created.");
        await render();
      } catch (err) {
        toast(err.message, "err");
      }
    });
  }

  /* =============================== MEMBERS ============================= */
  async function renderMembers() {
    const canManage = !!state.caps.manage_members;
    const topActions = isMember()
      ? ""
      : `${
          canManage ? `<button class="btn btn-ghost" id="wa-expiring" title="Send WhatsApp reminders to members expiring soon">${ic.chat} WhatsApp Reminders</button>` : ""
        }${canManage ? `<button class="btn btn-ghost" id="email-reminders" title="Email renewal reminders to members expiring soon">${ic.mail} Email Reminders</button>` : ""}${canManage ? `<button class="btn btn-ghost" id="birthday-wishes" title="Email birthday wishes to members">${ic.mail} Birthday Wishes</button>` : ""
        }<a class="btn btn-ghost" href="/api/members/export/csv" download title="Download the member list as a CSV file">${ic.download} Export CSV</a>${
          canManage ? `<button class="btn btn-primary" id="add-member">${ic.plus} Add Member</button>` : ""
        }`;
    setTopbar(isMember() ? "My Profile" : "Members", longDate(), topActions);
    $("#page").innerHTML = `
      <section class="card">
        ${
          isMember()
            ? ""
            : `<div class="toolbar">
                <div class="search">${ic.search}<input id="member-search" class="input" placeholder="Search by name, phone or email..." /></div>
                <select id="member-filter" class="input select" style="width:170px" aria-label="Filter by status">
                  <option value="all">All statuses</option>
                  <option value="active">Active</option>
                  <option value="expired">Expired</option>
                  <option value="frozen">Frozen</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>`
        }
        <div id="members-table"></div>
      </section>`;

    const refresh = async () => {
      const q = new URLSearchParams();
      const searchEl = $("#member-search");
      const filterEl = $("#member-filter");
      if (searchEl && searchEl.value.trim()) q.set("search", searchEl.value.trim());
      if (filterEl && filterEl.value !== "all") q.set("status", filterEl.value);
      state.members = await api("/members" + (q.toString() ? "?" + q.toString() : ""));
    state.membersPage = 1;
      renderMembersTable(state.members);
    };

    const searchEl = $("#member-search");
    if (searchEl) {
      let timer;
      searchEl.addEventListener("input", () => {
        clearTimeout(timer);
        timer = setTimeout(refresh, 180);
      });
      $("#member-filter").addEventListener("change", refresh);
    }
    const addBtn = $("#add-member");
    if (addBtn) addBtn.addEventListener("click", () => openMemberModal());
    const waBtn = $("#wa-expiring");
    if (waBtn) waBtn.addEventListener("click", () => openWhatsAppDueModal());
    const emailRemBtn = $("#email-reminders");
    if (emailRemBtn) emailRemBtn.addEventListener("click", async () => {
      try {
        const r = await api("/reminders/send", { method: "POST", body: { days: 7 } });
        toast(`Sent ${r.sent} of ${r.total} reminder(s).`);
      } catch (e) {
        toast(e.message, "err");
      }
    });
    const bdayBtn = $("#birthday-wishes");
    if (bdayBtn) bdayBtn.addEventListener("click", async () => {
      try {
        const r = await api("/birthdays/send", { method: "POST" });
        toast(`Sent ${r.sent} of ${r.total} birthday wish(es).`);
      } catch (e) {
        toast(e.message, "err");
      }
    });
    $("#members-table").addEventListener("click", (e) => {
      const profile = e.target.closest("[data-profile]");
      const pass = e.target.closest("[data-pass]");
      const progress = e.target.closest("[data-progress]");
      const loyalty = e.target.closest("[data-loyalty]");
      const badges = e.target.closest("[data-badges]");
      const waiver = e.target.closest("[data-waiver]");
      const aicoach = e.target.closest("[data-aicoach]");
      const aimsg = e.target.closest("[data-aimsg]");
      const renew = e.target.closest("[data-renew]");
      const edit = e.target.closest("[data-edit]");
      const del = e.target.closest("[data-del]");
      const email = e.target.closest("[data-email]");
      const freeze = e.target.closest("[data-freeze]");
      const unfreeze = e.target.closest("[data-unfreeze]");
      const find = (id) => state.members.find((m) => m.id === Number(id));
      if (profile) {
        const m = find(profile.dataset.profile);
        if (m) openMemberProfile(m);
      } else if (pass) {
        const m = find(pass.dataset.pass);
        if (m) openPassModal(m);
      } else if (freeze) {
        const m = find(freeze.dataset.freeze);
        if (m) openFreezeModal(m);
      } else if (unfreeze) {
        const m = find(unfreeze.dataset.unfreeze);
        if (m) openUnfreezeModal(m);
      } else if (email) {
        const m = find(email.dataset.email);
        if (m) {
          const g = state.gym;
          const statusLine = m.eff_status === "expired" ? `expired on ${fmtDate(m.expiry_date)}` : `expires on ${fmtDate(m.expiry_date)}`;
          openEmailModal({
            title: "Email Member",
            subtitle: `${m.name} · ${m.email}`,
            to: m.email,
            subject: `${g.gym_name || "Gym"} — Membership reminder`,
            message: `Hello ${m.name},\n\nThis is a reminder from ${g.gym_name || "the gym"}. Your membership ${statusLine}.\n\nPlease renew at the front desk to keep your access.\n\n— ${g.gym_name || "Gym"}\n${g.phone || ""}${g.address ? `\n${g.address}` : ""}`,
          });
        }
      } else if (progress) {
        const m = find(progress.dataset.progress);
        if (m) openProgressModal(m);
      } else if (loyalty) {
        const m = find(loyalty.dataset.loyalty);
        if (m) openLoyaltyModal(m);
      } else if (badges) {
        const m = find(badges.dataset.badges);
        if (m) openBadgesModal(m);
      } else if (waiver) {
        const m = find(waiver.dataset.waiver);
        if (m) openWaiverModal(m);
      } else if (aicoach) {
        const m = find(aicoach.dataset.aicoach);
        if (m) openAiCoachModal(m);
      } else if (aimsg) {
        const m = find(aimsg.dataset.aimsg);
        if (m) openAiReminderModal(m);
      } else if (renew) {
        const m = find(renew.dataset.renew);
        if (m) openRenewModal(m);
      } else if (edit) {
        const m = find(edit.dataset.edit);
        if (m) openMemberModal(m);
      } else if (del) {
        const m = find(del.dataset.del);
        if (m) {
          confirmModal({
            title: "Delete Member",
            message: `Delete <strong>${esc(m.name)}</strong>? This also deletes their payments, attendance and plans. This cannot be undone.`,
            confirmLabel: "Delete Member",
            onConfirm: async () => {
              await api(`/members/${m.id}`, { method: "DELETE" });
              closeModal();
              toast("Member deleted.");
              await render();
            },
          });
        }
      }
    });

    let resizeTimer;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (state.members) renderMembersTable(state.members);
      }, 150);
    };
    window.addEventListener("resize", onResize);
    await refresh();
  }

  function openMemberProfile(m) {
    const g = state.gym;
    const modal = openModal({
      title: "Member Profile",
      subtitle: `${m.name} · ${m.member_code || ""}`,
      body: `
        <div class="profile-grid">
          <div class="profile-head">
            ${avatar(m.name, m.photo)}
            <div>
              <div class="cell-name" style="font-size:18px">${esc(m.name)}${Number(m.waiver_high_risk) === 1 ? ` <span class="chip chip-bad">⚠ High risk</span>` : ""}</div>
              <div class="cell-sub">${esc(m.member_code || "")} · ${esc(m.phone)}${m.email ? " · " + esc(m.email) : ""}</div>
              <div style="margin-top:6px">${memberPill(m)}</div>
            </div>
          </div>
          <div class="profile-section">
            <h3>Personal</h3>
            <div class="profile-rows">
              <div><span>Gender</span><strong>${esc(m.gender || "—")}</strong></div>
              <div><span>Date of birth</span><strong>${m.dob ? fmtDate(m.dob) : "—"}</strong></div>
              <div><span>Height</span><strong>${m.height_cm ? m.height_cm + " cm" : "—"}</strong></div>
              <div><span>Referred by</span><strong>${esc(m.referred_by || "—")}</strong></div>
              <div><span>Joined</span><strong>${fmtDate(m.created_at ? String(m.created_at).slice(0,10) : "")}</strong></div>
            </div>
          </div>
          <div class="profile-section">
            <h3>Contact & Address</h3>
            <div class="profile-rows">
              <div><span>Phone</span><strong>${esc(m.phone || "—")}</strong></div>
              <div><span>Email</span><strong>${esc(m.email || "—")}</strong></div>
              <div><span>Address</span><strong>${esc(m.address || "—")}</strong></div>
              <div><span>Area</span><strong>${esc(m.area || "—")}</strong></div>
              <div><span>City</span><strong>${esc(m.city || "—")}</strong></div>
              <div><span>Pincode</span><strong>${esc(m.pincode || "—")}</strong></div>
            </div>
          </div>
          <div class="profile-section">
            <h3>Membership</h3>
            <div class="profile-rows">
              <div><span>Plan</span><strong>${m.plan_name ? esc(m.plan_name) + (m.plan_months ? ` (${m.plan_months} mo)` : "") : "—"}</strong></div>
              <div><span>Started</span><strong>${fmtDate(m.start_date)}</strong></div>
              <div><span>Expires</span><strong>${fmtDate(m.expiry_date)}</strong> <span class="cell-sub">${expiryNote(m)}</span></div>
              <div><span>Status</span><strong>${esc(m.eff_status || m.status)}</strong></div>
              ${m.eff_status === "frozen" && m.frozen_until ? `<div><span>Frozen until</span><strong>${fmtDate(m.frozen_until)}</strong></div>` : ""}
              <div><span>Balance due</span><strong class="neg">${Number(m.balance) > 0 ? fmtMoney(m.balance) : "—"}</strong></div>
              <div><span>Loyalty points</span><strong>${Number(m.loyalty_points) || 0}</strong></div>
              <div><span>Family group</span><strong>${esc(m.family_group_name || "—")}</strong></div>
              <div><span>Last check-in</span><strong>${m.last_checkin ? fmtDate(m.last_checkin) : "—"}</strong></div>
            </div>
          </div>
          ${m.notes ? `<div class="profile-section"><h3>Notes</h3><p class="cell-sub" style="white-space:pre-wrap">${esc(m.notes)}</p></div>` : ""}
          <div class="modal-actions">
            <button type="button" class="btn btn-ghost" data-close2>Close</button>
            ${state.caps.manage_members ? `<button type="button" class="btn btn-ghost" data-edit-profile="${m.id}">Edit</button>` : ""}
            ${state.caps.manage_payments ? `<button type="button" class="btn btn-primary" data-renew-profile="${m.id}">Renew</button>` : ""}
          </div>
        </div>`,
    });
    $("[data-close2]", modal).addEventListener("click", closeModal);
    const editBtn = $("[data-edit-profile]", modal);
    if (editBtn) editBtn.addEventListener("click", () => { closeModal(); openMemberModal(m); });
    const renewBtn = $("[data-renew-profile]", modal);
    if (renewBtn) renewBtn.addEventListener("click", () => { closeModal(); openRenewModal(m); });
  }

  function memberActionsHtml(m, labeled) {
    const cls = labeled ? "btn btn-ghost btn-sm member-action-btn" : "icon-btn";
    const aCls = labeled ? "btn btn-ghost btn-sm member-action-btn" : "icon-btn";
    const btn = (attr, icon, label, extra = "") =>
      labeled
        ? `<button class="${cls}" ${attr} ${extra}>${icon} <span>${label}</span></button>`
        : `<button class="${cls}" ${attr} title="${label}" aria-label="${label}" ${extra}>${icon}</button>`;
    const link = (href, icon, label) =>
      labeled
        ? `<a class="${aCls}" href="${href}" target="_blank" rel="noopener">${icon} <span>${label}</span></a>`
        : `<a class="${aCls}" target="_blank" rel="noopener" title="${label}" aria-label="${label}" href="${href}">${icon}</a>`;
    // Primary actions shown inline
    const primary = [
      btn(`data-profile="${m.id}"`, ic.user, "Profile"),
      state.caps.manage_payments ? `<button class="btn btn-primary btn-sm member-action-btn" data-renew="${m.id}">${ic.money} Renew</button>` : "",
      state.caps.manage_members ? btn(`data-edit="${m.id}"`, ic.edit, "Edit") : "",
    ].filter(Boolean).join("");
    // Secondary actions in dropdown
    const secondary = [
      btn(`data-pass="${m.id}"`, ic.qr, "QR Pass"),
      btn(`data-progress="${m.id}"`, ic.activity, "Progress"),
      btn(`data-loyalty="${m.id}"`, ic.star || ic.trophy, "Points"),
      btn(`data-badges="${m.id}"`, ic.trophy || ic.star, "Badges"),
      btn(`data-waiver="${m.id}"`, ic.clipboard, "Waiver"),
      btn(`data-aicoach="${m.id}"`, ic.spark, "AI Coach"),
      btn(`data-aimsg="${m.id}"`, ic.chat, "AI Msg"),
      state.caps.manage_members && m.phone
        ? link(
            esc(
              waLink(
                m.phone,
                `Hello ${m.name}, this is ${state.gym.gym_name || "the gym"}. Your membership ${m.eff_status === "expired" ? "expired" : "expires"} on ${fmtDate(m.expiry_date)}. Please renew at the front desk.`,
              ),
            ),
            ic.chat,
            "WhatsApp",
          )
        : "",
      state.caps.manage_members && m.email
        ? btn(`data-email="${m.id}"`, ic.mail, "Email")
        : "",
      state.caps.manage_members && m.eff_status === "active"
        ? btn(`data-freeze="${m.id}"`, ic.freeze, "Freeze")
        : "",
      state.caps.manage_members && m.status === "frozen"
        ? btn(`data-unfreeze="${m.id}"`, ic.play, "Unfreeze")
        : "",
      state.caps.manage_members
        ? `<button class="btn btn-ghost btn-sm member-action-btn danger" data-del="${m.id}">${ic.trash} <span>Delete</span></button>`
        : "",
    ].filter(Boolean);
    const dropdown = secondary.length
      ? `<div class="action-dropdown" data-dropdown="${m.id}">
           <button class="btn btn-ghost btn-sm member-action-btn" data-menu-toggle="${m.id}" aria-haspopup="true" aria-expanded="false">${ic.more || "⋯"} More</button>
           <div class="action-menu" data-menu="${m.id}" hidden>${secondary.join("")}</div>
         </div>`
      : "";
    return `<div class="member-actions-wrap">${primary}${dropdown}</div>`;
  }

  const MEMBERS_PAGE_SIZE = 12;
  function renderMembersTable(members) {
    const wrap = $("#members-table");
    if (!members.length) {
      wrap.innerHTML = `<div class="empty-state">${ic.users}<h3>No members found</h3><p>${isMember() ? "Your member record is not linked to this login." : "Try a different search, or add a new member to get started."}</p>${state.caps.manage_members ? `<button class="btn btn-primary" id="empty-add-member">${ic.plus} Add Member</button>` : ""}</div>`;
      const b = $("#empty-add-member");
      if (b) b.addEventListener("click", () => openMemberModal());
      return;
    }
    const page = state.membersPage || 1;
    const totalPages = Math.max(1, Math.ceil(members.length / MEMBERS_PAGE_SIZE));
    if (page > totalPages) state.membersPage = totalPages;
    const curPage = state.membersPage || 1;
    const startIdx = (curPage - 1) * MEMBERS_PAGE_SIZE;
    const pageMembers = members.slice(startIdx, startIdx + MEMBERS_PAGE_SIZE);
    const tp = Math.max(1, Math.ceil(members.length / MEMBERS_PAGE_SIZE));
    const paginationHtml = tp > 1 ? `<div class="pagination"><button class="btn btn-ghost btn-sm" data-page="prev" ${curPage <= 1 ? "disabled" : ""}>Prev</button><span>Page ${curPage} of ${tp} · ${members.length} members</span><button class="btn btn-ghost btn-sm" data-page="next" ${curPage >= tp ? "disabled" : ""}>Next</button></div>` : `<div class="pagination"><span>${members.length} members</span></div>`;
    const isMobile = window.matchMedia && window.matchMedia("(max-width: 720px)").matches;
    if (isMobile) {
      wrap.innerHTML = `<div class="member-cards">${pageMembers.map((m) => `
        <article class="member-card">
          <div class="member-card-head">
            ${avatar(m.name, m.photo)}
            <div class="member-card-title">
              <div class="cell-name">${esc(m.name)}${Number(m.waiver_high_risk) === 1 ? ` <span class="chip chip-bad" title="${esc(m.waiver_risk_flags || "")}">⚠ High risk</span>` : ""}</div>
              <div class="cell-sub">${m.member_code ? `<strong>${esc(m.member_code)}</strong> · ` : ""}${esc(m.phone)}${m.city ? " · " + esc(m.city) : ""}${m.email ? " · " + esc(m.email) : ""}${Number(m.loyalty_points) > 0 ? " · " + Number(m.loyalty_points) + " pts" : ""}</div>
            </div>
            <div>${memberPill(m)}</div>
          </div>
          <div class="member-card-meta">
            <div><span>Plan</span><strong>${m.plan_name ? esc(m.plan_name) + (m.plan_months ? ` (${m.plan_months} mo)` : "") : "—"}</strong>${Number(m.balance) > 0 ? ` <span class="neg">Due ${fmtMoney(m.balance)}</span>` : ""}</div>
            <div><span>Started</span><strong>${fmtDate(m.start_date)}</strong></div>
            <div><span>Expires</span><strong>${fmtDate(m.expiry_date)}</strong> <span class="cell-sub">${expiryNote(m)}</span>${m.eff_status === "frozen" && m.frozen_until ? ` <span class="cell-sub">Frozen until ${fmtDate(m.frozen_until)}</span>` : ""}</div>
          </div>
          <div class="member-card-actions">${memberActionsHtml(m, true)}</div>
        </article>`).join("")}</div>${paginationHtml}`;
      // pagination handlers
      wrap.querySelectorAll("[data-page]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (btn.dataset.page === "prev" && (state.membersPage || 1) > 1) state.membersPage--;
          if (btn.dataset.page === "next") state.membersPage = (state.membersPage || 1) + 1;
          renderMembersTable(state.members);
        });
      });
      wrap.querySelectorAll("[data-menu-toggle]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const id = btn.dataset.menuToggle;
          const menu = wrap.querySelector(`[data-menu="${id}"]`);
          if (!menu) return;
          const willOpen = menu.hidden;
          wrap.querySelectorAll(".action-menu").forEach((m) => { m.hidden = true; });
          wrap.querySelectorAll("[data-menu-toggle]").forEach((b) => b.setAttribute("aria-expanded", "false"));
          if (willOpen) { menu.hidden = false; btn.setAttribute("aria-expanded", "true"); }
        });
      });
      return;
    }
    wrap.innerHTML = `<div class="table-wrap"><table class="table">
      <thead><tr><th>Member</th><th>Plan</th><th>Started</th><th>Expires</th><th>Status</th><th class="ta-right">Actions</th></tr></thead>
      <tbody>${pageMembers
        .map((m) => {
          const actions = memberActionsHtml(m, true);
          return `<tr>
            <td><div class="member-cell">${avatar(m.name, m.photo)}<div><div class="cell-name">${esc(m.name)}${Number(m.waiver_high_risk) === 1 ? ` <span class="chip chip-bad" title="${esc(m.waiver_risk_flags || "")}">⚠ High risk</span>` : ""}</div><div class="cell-sub">${m.member_code ? `<strong>${esc(m.member_code)}</strong> · ` : ""}${esc(m.phone)}${m.city ? " · " + esc(m.city) : ""}${m.email ? " · " + esc(m.email) : ""}${Number(m.loyalty_points) > 0 ? " · " + Number(m.loyalty_points) + " pts" : ""}</div></div></div></td>
            <td>${m.plan_name ? `<div class="cell-name">${esc(m.plan_name)}</div><div class="cell-sub">${m.plan_months} month${m.plan_months === 1 ? "" : "s"}</div>` : `<span class="muted">—</span>`}${Number(m.balance) > 0 ? `<div class="cell-sub neg">Due ${fmtMoney(m.balance)}</div>` : ""}</td>
            <td class="nowrap">${fmtDate(m.start_date)}</td>
            <td class="nowrap"><div>${fmtDate(m.expiry_date)}</div><div class="cell-sub">${expiryNote(m)}</div>${m.eff_status === "frozen" && m.frozen_until ? `<div class="cell-sub">Frozen until ${fmtDate(m.frozen_until)}</div>` : ""}</td>
            <td>${memberPill(m)}</td>
            <td class="ta-right"><div class="row-actions">${actions}</div></td>
          </tr>`;
        })
        .join("")}</tbody>
    </table></div>${paginationHtml}`;
    wrap.querySelectorAll("[data-page]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.page === "prev" && (state.membersPage || 1) > 1) state.membersPage--;
        if (btn.dataset.page === "next") state.membersPage = (state.membersPage || 1) + 1;
        renderMembersTable(state.members);
      });
    });
    wrap.querySelectorAll("[data-menu-toggle]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.dataset.menuToggle;
        const menu = wrap.querySelector(`[data-menu="${id}"]`);
        if (!menu) return;
        const willOpen = menu.hidden;
        wrap.querySelectorAll(".action-menu").forEach((m) => { m.hidden = true; });
        wrap.querySelectorAll("[data-menu-toggle]").forEach((b) => b.setAttribute("aria-expanded", "false"));
        if (willOpen) { menu.hidden = false; btn.setAttribute("aria-expanded", "true"); }
      });
    });
  }

  function openFreezeModal(member) {
    const modal = openModal({
      title: "Freeze Membership",
      subtitle: `${member.name} · pause membership`,
      body: `<form id="freeze-form" class="form">
        <p class="cell-sub">Check-ins are blocked while the membership is frozen. The expiry date moves forward by the same number of days.</p>
        <div class="form-row">
          <label class="field"><span>Freeze for (days) *</span><input class="input" type="number" name="days" min="1" max="180" step="1" required value="7" /></label>
          <label class="field"><span>New expiry date</span><input class="input" type="date" id="freeze-new-expiry" value="${addDaysISO(member.expiry_date, 7)}" disabled /></label>
        </div>
        <label class="field"><span>Reason (optional)</span><input class="input" name="reason" maxlength="200" placeholder="e.g. Travel, injury, medical rest" /></label>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">Freeze Membership</button></div>
      </form>`,
    });
    const form = $("#freeze-form", modal);
    const daysEl = form.querySelector('input[name="days"]');
    const expiryEl = $("#freeze-new-expiry", form);
    daysEl.addEventListener("input", () => {
      const n = Math.max(1, Math.min(180, Math.round(Number(daysEl.value) || 0)));
      expiryEl.value = addDaysISO(member.expiry_date, n || 0);
    });
    $("[data-cancel]", form).addEventListener("click", closeModal);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      try {
        const res = await api(`/members/${member.id}/freeze`, {
          method: "POST",
          body: { days: Number(fd.get("days")), reason: String(fd.get("reason") || "").trim() },
        });
        closeModal();
        toast(`${member.name} is frozen until ${fmtDate(res.frozen_until)}. Expiry is now ${fmtDate(res.expiry_date)}.`);
        await render();
      } catch (err) {
        toast(err.message, "err");
      }
    });
  }

  function openUnfreezeModal(member) {
    confirmModal({
      title: "Unfreeze Membership",
      subtitle: `${member.name}`,
      message: `Turn the membership back to <strong>active</strong>? The expiry date stays at <strong>${fmtDate(member.expiry_date)}</strong>.`,
      confirmLabel: "Unfreeze",
      onConfirm: async () => {
        try {
          await api(`/members/${member.id}/unfreeze`, { method: "POST" });
          closeModal();
          toast(`${member.name} is active again.`);
          await render();
        } catch (err) {
          toast(err.message, "err");
        }
      },
    });
  }

  async function openWhatsAppDueModal() {
    let members;
    try {
      members = await api("/members");
    } catch (e) {
      return toast(e.message, "err");
    }
    const today = todayISO();
    const soon = addDaysISO(today, 7);
    const due = members
      .filter((m) => (m.eff_status === "active" && m.expiry_date <= soon) || m.eff_status === "expired")
      .sort((a, b) => a.expiry_date.localeCompare(b.expiry_date));
    const gymName = state.gym.gym_name || "the gym";
    const list = due.length
      ? `<div class="exp-list">${due
          .map((m) => {
            const line = m.eff_status === "expired" ? `expired on ${fmtDate(m.expiry_date)}` : `expires on ${fmtDate(m.expiry_date)}`;
            const msg = `Hello ${m.name}, this is ${gymName}. Your membership ${line}. Please renew at the front desk to keep your access.`;
            return `<div class="exp-row">
              ${avatar(m.name)}
              <div class="exp-info"><div class="exp-name">${esc(m.name)}</div><div class="exp-sub">${esc(m.plan_name || "No plan")} · ${m.eff_status === "expired" ? "Expired" : `${m.days_left} day${m.days_left === 1 ? "" : "s"} left`} · ${fmtDate(m.expiry_date)}</div></div>
              ${m.phone ? `<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="${esc(waLink(m.phone, msg))}">${ic.chat} WhatsApp</a>` : `<span class="muted">No phone</span>`}
            </div>`;
          })
          .join("")}</div>`
      : `<div class="empty-mini">No members are expiring in the next 7 days or already expired.</div>`;
    openModal({
      title: "WhatsApp Renewal Reminders",
      subtitle: `${due.length} member${due.length === 1 ? "" : "s"} to remind · expiring in 7 days or expired`,
      body: `${list}<div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Close</button></div>`,
    });
    const modal = $("#modal-root");
    const closeBtn = modal.querySelector("[data-cancel]");
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
  }

  async function openPassModal(member) {
    try {
      const data = await api(`/members/${member.id}/qr`);
      const m = data.member;
      openModal({
        title: "Member Pass",
        subtitle: "Scan at the front desk to check in",
        body: `<div class="pass-card">
          <div class="pass-head">${avatar(m.name)}<div><div class="rw-name">${esc(m.name)}</div><div class="rw-sub">${esc(m.plan_name || "No plan")} · ${esc(m.phone || "")}</div></div></div>
          <div class="pass-status">${memberPill(m)} <span class="cell-sub">${expiryNote(m)}</span></div>
          <div class="qr-wrap"><img src="${data.qr}" alt="QR pass for ${esc(m.name)}" width="240" height="240" /><div class="qr-token">${esc(data.token)}</div></div>
          <p class="pass-hint">Show this QR at reception. The front desk scans it in the Attendance page.</p>
        </div>`,
      });
    } catch (e) {
      toast(e.message, "err");
    }
  }

  async function openProgressModal(member) {
    let rows;
    try {
      rows = await api(`/members/${member.id}/progress`);
    } catch (e) {
      return toast(e.message, "err");
    }
    let photos = [];
    try {
      photos = await api(`/members/${member.id}/photos`);
    } catch (e) {
      photos = [];
    }
    const canEdit = !!state.caps.manage_members || !!state.caps.manage_coaching;
    const list = rows.length
      ? `<div class="table-wrap"><table class="table">
          <thead><tr><th>Date</th><th>Weight</th><th>Body fat</th><th>Chest</th><th>Waist</th><th>Arms</th><th>Notes</th>${canEdit ? "<th></th>" : ""}</tr></thead>
          <tbody>${rows
            .map(
              (r) => `<tr>
                <td class="nowrap">${fmtDate(r.date)}</td>
                <td>${r.weight != null ? esc(r.weight) + " kg" : "—"}</td>
                <td>${r.body_fat != null ? esc(r.body_fat) + "%" : "—"}</td>
                <td>${r.chest != null ? esc(r.chest) + " cm" : "—"}</td>
                <td>${r.waist != null ? esc(r.waist) + " cm" : "—"}</td>
                <td>${r.arms != null ? esc(r.arms) + " cm" : "—"}</td>
                <td><span class="muted">${esc(r.notes || "—")}</span></td>
                ${canEdit ? `<td class="ta-right"><button class="icon-btn danger" data-progress-del="${r.id}" title="Delete entry" aria-label="Delete entry">${ic.trash}</button></td>` : ""}
              </tr>`,
            )
            .join("")}</tbody>
        </table></div>`
      : `<div class="empty-mini">No measurements yet.</div>`;
    const formHtml = canEdit
      ? `<div class="card-head" style="margin-top:18px;margin-bottom:10px"><h3 class="card-title">Add Measurement</h3></div>
        <form id="progress-form" class="form">
          <div class="form-row">
            <label class="field"><span>Date *</span><input class="input" type="date" name="date" required value="${todayISO()}" /></label>
            <label class="field"><span>Weight (kg)</span><input class="input" type="number" name="weight" step="0.1" min="0" placeholder="e.g. 72.5" /></label>
          </div>
          <div class="form-row cols-4">
            <label class="field"><span>Body fat (%)</span><input class="input" type="number" name="body_fat" step="0.1" min="0" /></label>
            <label class="field"><span>Chest (cm)</span><input class="input" type="number" name="chest" step="0.1" min="0" /></label>
            <label class="field"><span>Waist (cm)</span><input class="input" type="number" name="waist" step="0.1" min="0" /></label>
            <label class="field"><span>Arms (cm)</span><input class="input" type="number" name="arms" step="0.1" min="0" /></label>
          </div>
          <label class="field"><span>Notes</span><input class="input" name="notes" placeholder="Optional" /></label>
          <div class="modal-actions"><button type="submit" class="btn btn-primary">${ic.plus} Add Measurement</button></div>
        </form>`
      : "";
    const metrics = [
      { key: "weight", label: "Weight", unit: "kg" },
      { key: "body_fat", label: "Body fat", unit: "%" },
      { key: "waist", label: "Waist", unit: "cm" },
      { key: "chest", label: "Chest", unit: "cm" },
      { key: "arms", label: "Arms", unit: "cm" },
    ];
    let chartHtml = "";
    for (const mt of metrics) {
      const pts = rows
        .filter((r) => r[mt.key] != null)
        .map((r) => ({ d: r.date, v: Number(r[mt.key]) }))
        .sort((a, b) => String(a.d).localeCompare(String(b.d)));
      if (pts.length < 2) continue;
      const W = 560, H = 150, padX = 24, padY = 22;
      const min = Math.min(...pts.map((p) => p.v)), max = Math.max(...pts.map((p) => p.v));
      const span = max - min || 1;
      const xy = pts.map((p, i) => [padX + (i * (W - padX * 2)) / (pts.length - 1), padY + (1 - (p.v - min) / span) * (H - padY * 2)]);
      const line = xy.map((c, i) => `${i ? "L" : "M"}${c[0].toFixed(1)},${c[1].toFixed(1)}`).join(" ");
      const area = `${line} L${xy[xy.length - 1][0].toFixed(1)},${H - 8} L${xy[0][0].toFixed(1)},${H - 8} Z`;
      const first = pts[0].v, last = pts[pts.length - 1].v;
      const diff = last - first;
      const good = mt.key === "weight" || mt.key === "body_fat" || mt.key === "waist" ? diff <= 0 : diff >= 0;
      chartHtml = `<div class="spark-card">
        <div class="spark-head">
          <div><div class="spark-label">${mt.label} trend</div><div class="spark-range">${esc(fmtDate(pts[0].d))} → ${esc(fmtDate(pts[pts.length - 1].d))}</div></div>
          <div class="spark-now"><strong>${esc(last)}</strong> ${mt.unit} <span class="spark-delta ${diff === 0 ? "" : good ? "good" : "bad"}">${diff > 0 ? "+" : ""}${diff.toFixed(1)} ${mt.unit}</span></div>
        </div>
        <svg class="spark" viewBox="0 0 ${W} ${H}" aria-label="${mt.label} trend">
          <defs><linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e50914" stop-opacity="0.35"/><stop offset="100%" stop-color="#e50914" stop-opacity="0"/></linearGradient></defs>
          <path d="${area}" fill="url(#sparkFill)" class="spark-area"/>
          <path d="${line}" fill="none" stroke="#ff2d3d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" pathLength="1" class="spark-line"/>
          ${xy.map((c) => `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="4.5" class="spark-dot"/>`).join("")}
        </svg>
      </div>`;
      break;
    }
    const latestWeight = rows.find((r) => r.weight != null)?.weight;
    const heightCm = Number(member.height_cm || 0);
    const bmi = latestWeight && heightCm > 0 ? Number(latestWeight) / Math.pow(heightCm / 100, 2) : null;
    const bmiLabel = bmi ? (bmi < 18.5 ? "Underweight" : bmi < 25 ? "Normal" : bmi < 30 ? "Overweight" : "Obese") : "";
    const bmiHtml = bmi
      ? `<div class="bmi-strip"><strong>BMI ${bmi.toFixed(1)}</strong> · ${bmiLabel} <span class="muted">(height ${esc(heightCm)} cm · weight ${esc(latestWeight)} kg)</span></div>`
      : member.height_cm
        ? `<div class="bmi-strip muted">Add a weight entry to see BMI.</div>`
        : `<div class="bmi-strip muted">Tip: add height in “Edit member” to see BMI here.</div>`;
    const canPhoto = !!state.caps.manage_members || !!state.caps.manage_coaching || (state.user && state.user.member_id === member.id);
    const photosHtml = `
      <div class="card-head" style="margin-top:18px;margin-bottom:10px"><h3 class="card-title">Progress Photos</h3></div>
      <div class="photo-grid">${photos.length ? photos.map((ph) => `<div class="photo-card">
        <img src="${esc(ph.photo)}" alt="${esc(ph.kind)}" />
        <div class="photo-meta"><span class="pill">${esc(ph.kind)}</span> <span class="muted">${esc(fmtDate(ph.taken_on))}</span></div>
        ${ph.note ? `<div class="muted" style="font-size:12px;margin-top:4px">${esc(ph.note)}</div>` : ""}
        ${canPhoto ? `<button class="icon-btn danger" data-photo-del="${ph.id}" title="Delete" style="position:absolute;top:6px;right:6px">${ic.trash}</button>` : ""}
      </div>`).join("") : `<div class="empty-mini">No photos yet.</div>`}</div>
      ${canPhoto ? `<form id="photo-form" class="form" style="margin-top:12px">
        <div class="form-row">
          <label class="field"><span>Photo *</span><input class="input" type="file" name="photo" accept="image/*" required /></label>
          <label class="field"><span>Kind</span><select class="input select" name="kind"><option value="before">Before</option><option value="after">After</option><option value="progress" selected>Progress</option></select></label>
        </div>
        <div class="form-row">
          <label class="field"><span>Date</span><input class="input" type="date" name="taken_on" value="${todayISO()}" /></label>
          <label class="field"><span>Note</span><input class="input" name="note" placeholder="Optional" /></label>
        </div>
        <div class="modal-actions"><button type="submit" class="btn btn-primary">${ic.plus} Add Photo</button></div>
      </form>` : ""}`;
    const modal = openModal({
      title: "Body Progress",
      subtitle: `${member.name} · measurements history`,
      body: `${bmiHtml}${chartHtml}<div class="progress-list">${list}</div>${formHtml}${photosHtml}`,
    });
    const formEl = $("#progress-form", modal);
    if (formEl) {
      formEl.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(formEl);
        try {
          await api(`/members/${member.id}/progress`, {
            method: "POST",
            body: {
              date: String(fd.get("date") || ""),
              weight: fd.get("weight") ? Number(fd.get("weight")) : null,
              body_fat: fd.get("body_fat") ? Number(fd.get("body_fat")) : null,
              chest: fd.get("chest") ? Number(fd.get("chest")) : null,
              waist: fd.get("waist") ? Number(fd.get("waist")) : null,
              arms: fd.get("arms") ? Number(fd.get("arms")) : null,
              notes: String(fd.get("notes") || "").trim(),
            },
          });
          toast("Measurement saved.");
          await openProgressModal(member);
        } catch (err) {
          toast(err.message, "err");
        }
      });
    }
    const listEl = $(".progress-list", modal);
    listEl.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-progress-del]");
      if (!btn) return;
      try {
        await api(`/progress/${btn.dataset.progressDel}`, { method: "DELETE" });
        toast("Entry deleted.");
        await openProgressModal(member);
      } catch (err) {
        toast(err.message, "err");
      }
    });
    const photoForm = $("#photo-form", modal);
    if (photoForm) {
      photoForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(photoForm);
        const file = fd.get("photo");
        if (!file) return toast("Choose a photo.", "err");
        const reader = new FileReader();
        reader.onload = async () => {
          try {
            await api(`/members/${member.id}/photos`, {
              method: "POST",
              body: {
                photo: String(reader.result || ""),
                kind: String(fd.get("kind") || "progress"),
                taken_on: String(fd.get("taken_on") || ""),
                note: String(fd.get("note") || "").trim(),
              },
            });
            toast("Photo saved.");
            await openProgressModal(member);
          } catch (err) {
            toast(err.message, "err");
          }
        };
        reader.readAsDataURL(file);
      });
    }
    const photoGrid = $(".photo-grid", modal);
    if (photoGrid) {
      photoGrid.addEventListener("click", async (e) => {
        const btn = e.target.closest("[data-photo-del]");
        if (!btn) return;
        try {
          await api(`/photos/${btn.dataset.photoDel}`, { method: "DELETE" });
          toast("Photo deleted.");
          await openProgressModal(member);
        } catch (err) {
          toast(err.message, "err");
        }
      });
    }
  }

  async function openMemberModal(member = null, lead = null) {
    let plans, families = [];
    try {
      plans = await api("/plans");
      families = await api("/families").catch(() => []);
    } catch (e) {
      return toast(e.message, "err");
    }
    const usable = plans.filter((p) => p.active || (member && p.id === member.plan_id));
    if (!usable.length) {
      toast("Add a membership plan first.", "err");
      location.hash = "#/plans";
      return;
    }
    const isEdit = !!member;
    const statusOptions = ["active", "frozen", "inactive"];
    const body = `
      <form id="member-form" class="form">
        <div class="form-row">
          <label class="field"><span>Full name *</span><input class="input" name="name" required placeholder="e.g. Aarav Sharma" value="${esc(member?.name || lead?.name || "")}" /></label>
          <label class="field"><span>Phone *</span><input class="input" name="phone" required placeholder="e.g. 98200 11223" value="${esc(member?.phone || lead?.phone || "")}" /></label>
        </div>
        <div class="form-row">
          <label class="field"><span>Email *</span><input class="input" type="email" name="email" required placeholder="name@example.com" value="${esc(member?.email || "")}" /></label>
          <label class="field"><span>Live photo (identity)</span>
            <div class="photo-capture">
              <video id="photo-video" autoplay playsinline style="display:none;width:160px;height:120px;border-radius:8px;background:#000"></video>
              <canvas id="photo-canvas" style="display:none"></canvas>
              <img id="photo-preview" src="${esc(member?.photo || "")}" alt="" style="width:80px;height:80px;border-radius:50%;object-fit:cover;${member?.photo ? "" : "display:none"}" />
              <div class="photo-actions">
                <button type="button" class="btn btn-secondary btn-sm" id="photo-start">Open camera</button>
                <button type="button" class="btn btn-primary btn-sm" id="photo-snap" style="display:none">Capture</button>
                <button type="button" class="btn btn-ghost btn-sm" id="photo-clear" style="display:none">Remove</button>
              </div>
              <input type="hidden" name="photo" id="photo-data" value="${esc(member?.photo || "")}" />
            </div>
          </label>
          <label class="field"><span>Gender</span>
            <select class="input select" name="gender">
              ${["", "Male", "Female", "Other"].map((g) => `<option value="${g}" ${(member?.gender || "") === g ? "selected" : ""}>${g || "Select"}</option>`).join("")}
            </select>
          </label>
        </div>
        <div class="form-row">
          <label class="field"><span>Plan *</span>
            <select class="input select" name="plan_id" required>
              ${usable.map((p) => `<option value="${p.id}" ${member && member.plan_id === p.id ? "selected" : ""}>${esc(p.name)} — ${fmtMoney(p.price)} / ${p.duration_months} mo</option>`).join("")}
            </select>
          </label>
          <label class="field"><span>Start date *</span><input class="input" type="date" name="start_date" required value="${member?.start_date || todayISO()}" /></label>
        </div>
        ${
          isEdit
            ? `<div class="form-row">
                <label class="field"><span>Status</span>
                  <select class="input select" name="status">
                    ${statusOptions.map((s) => `<option value="${s}" ${member.status === s ? "selected" : ""}>${cap(s)}</option>`).join("")}
                  </select>
                </label>
                <label class="field"><span>Expiry date</span><input class="input" type="date" name="expiry_date" value="${member.expiry_date}" /></label>
              </div>`
            : `<div class="form-row check-row">
                <label class="check"><input type="checkbox" name="record_payment" checked /><span>Record payment now</span></label>
                <label class="field"><span>Payment method</span>
                  <select class="input select" name="payment_method">${["Cash", "UPI", "Card", "Bank"].map((m) => `<option>${m}</option>`).join("")}</select>
                </label>
              </div>
              <label class="field"><span>Amount paid now (₹)</span><input class="input" type="number" name="amount_paid" min="0" step="1" placeholder="Leave empty to pay the full plan price" /></label>
              <div id="upi-qr-box-member" class="empty-mini" style="display:none"></div>
              <div class="modal-actions" style="justify-content:flex-start">
                <button type="button" class="btn btn-ghost" id="upi-qr-member-btn">${ic.qr || ic.printer} UPI QR for plan</button>
              </div>
              <label class="field"><span>Discount code</span><input class="input" name="coupon_code" placeholder="Optional — e.g. ABF10" style="text-transform:uppercase" /></label>
              <p class="cell-sub">If the member pays less than the plan price, the rest is saved as pending due. A valid discount code lowers the plan price first.</p>`
        }
        <div class="form-row">
          <label class="field"><span>Date of birth</span><input class="input" type="date" name="dob" max="${todayISO()}" value="${esc(member?.dob || "")}" /></label>
          <label class="field"><span>Height (cm)</span><input class="input" type="number" name="height_cm" min="50" max="250" step="0.1" placeholder="Optional — used for BMI" value="${member?.height_cm ?? ""}" /></label>
        </div>
        <label class="field"><span>Family group</span>
          <select class="input select" name="family_group_id">
            <option value="">None</option>
            ${families.map((f) => `<option value="${f.id}" ${member?.family_group_id === f.id ? "selected" : ""}>${esc(f.name)}</option>`).join("")}
          </select>
        </label>
        <label class="field"><span>Address</span><input class="input" name="address" placeholder="Street / house no." value="${esc(member?.address || "")}" /></label>
        <div class="form-row">
          <label class="field"><span>Area</span><input class="input" name="area" placeholder="Area / locality" value="${esc(member?.area || "")}" /></label>
          <label class="field"><span>City</span><input class="input" name="city" placeholder="City" value="${esc(member?.city || "")}" /></label>
          <label class="field"><span>Pincode</span><input class="input" name="pincode" placeholder="Pincode" value="${esc(member?.pincode || "")}" /></label>
        </div>
        <label class="field"><span>Referred by</span><input class="input" name="referred_by" placeholder="Optional — who sent them?" value="${esc(member?.referred_by || "")}" /></label>
        <label class="field"><span>Notes</span><textarea class="input" name="notes" rows="2" placeholder="Optional notes">${esc(member?.notes || (lead ? `Goal: ${goalLabel(lead.goal)}${lead.notes ? " · " + lead.notes : ""}` : ""))}</textarea></label>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" data-cancel>Cancel</button>
          <button type="submit" class="btn btn-primary">${isEdit ? "Save Changes" : "Add Member"}</button>
        </div>
      </form>`;

    const modal = openModal({
      title: isEdit ? "Edit Member" : lead ? "Convert Lead to Member" : "Add Member",
      subtitle: isEdit ? "Update member details" : lead ? `New member from lead: ${lead.name}` : "Register a new gym member",
      body,
    });
    const form = $("#member-form", modal);
    const upiBtnM = $("#upi-qr-member-btn", modal);
    const upiBoxM = $("#upi-qr-box-member", modal);
    if (upiBtnM) {
      upiBtnM.addEventListener("click", async () => {
        const planSel = $('[name="plan_id"]', form);
        const plan = (plans || []).find((p) => p.id === Number(planSel.value));
        let amt = Number($('[name="amount_paid"]', form).value);
        if (!(amt > 0) && plan) amt = Number(plan.price);
        if (!(amt > 0)) return toast("Select a plan or enter amount.", "err");
        const nameInput = $('[name="name"]', form);
        try {
          const r = await api(`/upi/qr?amount=${amt}&member=${encodeURIComponent(nameInput ? nameInput.value : "")}`);
          upiBoxM.style.display = "block";
          upiBoxM.innerHTML = `<img src="${r.qr}" alt="UPI QR" style="width:200px;height:200px;border-radius:12px" /><div class="muted" style="margin-top:8px;font-size:12px">Scan to pay ${fmtMoney(amt)} to ${esc(r.upi_id)}</div>`;
        } catch (e) {
          toast(e.message, "err");
        }
      });
    }
    // live photo capture
    const video = $("#photo-video", modal);
    const canvas = $("#photo-canvas", modal);
    const preview = $("#photo-preview", modal);
    const snapBtn = $("#photo-snap", modal);
    const clearBtn = $("#photo-clear", modal);
    const startBtn = $("#photo-start", modal);
    const dataInput = $("#photo-data", modal);
    let stream = null;
    startBtn.addEventListener("click", async () => {
      if (stream) return;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 320, height: 240 } });
        video.srcObject = stream;
        video.style.display = "";
        snapBtn.style.display = "";
        startBtn.style.display = "none";
      } catch (e) {
        toast("Camera not available: " + e.message, "err");
      }
    });
    snapBtn.addEventListener("click", () => {
      const w = video.videoWidth || 320, h = video.videoHeight || 240;
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, w, h);
      // resize to 160x160 jpeg
      const out = document.createElement("canvas");
      out.width = 160; out.height = 160;
      const octx = out.getContext("2d");
      const size = Math.min(w, h);
      const sx = (w - size) / 2, sy = (h - size) / 2;
      octx.drawImage(canvas, sx, sy, size, size, 0, 0, 160, 160);
      const data = out.toDataURL("image/jpeg", 0.7);
      dataInput.value = data;
      preview.src = data;
      preview.style.display = "";
      // stop camera
      if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
      video.style.display = "none";
      snapBtn.style.display = "none";
      clearBtn.style.display = "";
      startBtn.style.display = "";
      startBtn.textContent = "Retake";
    });
    clearBtn.addEventListener("click", () => {
      dataInput.value = "";
      preview.src = "";
      preview.style.display = "none";
      clearBtn.style.display = "none";
      startBtn.textContent = "Open camera";
    });
    $("[data-cancel]", form).addEventListener("click", () => { if (stream) stream.getTracks().forEach((t) => t.stop()); closeModal(); });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const payload = {
        name: String(fd.get("name") || "").trim(),
        phone: String(fd.get("phone") || "").trim(),
        email: String(fd.get("email") || "").trim(),
        gender: String(fd.get("gender") || ""),
        plan_id: Number(fd.get("plan_id")),
        start_date: String(fd.get("start_date") || ""),
        notes: String(fd.get("notes") || "").trim(),
        referred_by: String(fd.get("referred_by") || "").trim(),
        address: String(fd.get("address") || "").trim(),
        area: String(fd.get("area") || "").trim(),
        city: String(fd.get("city") || "").trim(),
        pincode: String(fd.get("pincode") || "").trim(),
        family_group_id: Number(fd.get("family_group_id") || 0) || null,
        height_cm: fd.get("height_cm") === "" ? null : Number(fd.get("height_cm")),
        dob: String(fd.get("dob") || ""),
        photo: String(fd.get("photo") || "").trim(),
      };
      if (isEdit) {
        payload.status = String(fd.get("status") || "active");
        payload.expiry_date = String(fd.get("expiry_date") || "");
      } else {
        payload.record_payment = fd.get("record_payment") === "on";
        payload.payment_method = String(fd.get("payment_method") || "Cash");
        const paidRaw = String(fd.get("amount_paid") ?? "").trim();
        if (paidRaw !== "") payload.amount_paid = Number(paidRaw);
        const couponRaw = String(fd.get("coupon_code") || "").trim();
        if (couponRaw) payload.coupon_code = couponRaw;
      }
      try {
        let created = null;
        if (isEdit) await api(`/members/${member.id}`, { method: "PUT", body: payload });
        else {
          created = await api("/members", { method: "POST", body: payload });
          if (lead) await api(`/leads/${lead.id}`, { method: "PUT", body: { status: "joined" } });
        }
        closeModal();
        toast(isEdit ? "Member updated." : lead ? "Lead joined as a member." : "Member added.");
        await render();
        if (!isEdit && created) openWaiverModal(created);
      } catch (err) {
        toast(err.message, "err");
      }
    });
  }

  async function openLoyaltyModal(member) {
    let data;
    try {
      data = await api(`/members/${member.id}/loyalty`);
    } catch (e) {
      return toast(e.message, "err");
    }
    const body = `
      <div class="card" style="padding:12px;margin-bottom:12px">
        <div class="cell-name">${esc(member.name)}</div>
        <div class="cell-sub">Balance: <strong>${Number(data.points || 0)}</strong> points</div>
      </div>
      <div class="exp-list" style="max-height:180px;overflow:auto;margin-bottom:12px">
        ${(data.transactions || []).length ? data.transactions.map((t) => `<div class="exp-row"><div class="exp-info"><div class="exp-name">${Number(t.points) > 0 ? "+" : ""}${Number(t.points)} pts</div><div class="exp-sub">${esc(t.reason || "")} · ${fmtStamp(t.created_at)}</div></div></div>`).join("") : `<div class="empty-mini">No transactions yet.</div>`}
      </div>
      <form id="loyalty-award" class="form">
        <div class="form-row">
          <label class="field"><span>Award points</span><input class="input" type="number" name="points" min="1" step="1" placeholder="10" /></label>
          <label class="field"><span>Reason</span><input class="input" name="reason" placeholder="Bonus" /></label>
        </div>
        <button type="submit" class="btn btn-primary btn-sm">Award</button>
      </form>
      <form id="loyalty-redeem" class="form" style="margin-top:10px">
        <div class="form-row">
          <label class="field"><span>Redeem points</span><input class="input" type="number" name="points" min="1" step="1" placeholder="10" /></label>
          <label class="field"><span>Reason</span><input class="input" name="reason" placeholder="Discount" /></label>
        </div>
        <button type="submit" class="btn btn-ghost btn-sm">Redeem</button>
      </form>
    `;
    const modal = openModal({ title: "Loyalty Points", subtitle: member.name, body });
    const awardForm = $("#loyalty-award", modal);
    const redeemForm = $("#loyalty-redeem", modal);
    awardForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(awardForm);
      try {
        await api("/loyalty/award", { method: "POST", body: { member_id: member.id, points: Number(fd.get("points")), reason: String(fd.get("reason") || "").trim() } });
        toast("Points awarded.");
        closeModal();
        await render();
      } catch (err) {
        toast(err.message, "err");
      }
    });
    redeemForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(redeemForm);
      try {
        await api("/loyalty/redeem", { method: "POST", body: { member_id: member.id, points: Number(fd.get("points")), reason: String(fd.get("reason") || "").trim() } });
        toast("Points redeemed.");
        closeModal();
        await render();
      } catch (err) {
        toast(err.message, "err");
      }
    });
  }

  const PARQ_QUESTIONS = [
    { key: "heart_condition", label: "Has a doctor ever told you that you have a heart condition and you should only do physical activity recommended by a doctor?" },
    { key: "chest_pain_activity", label: "Do you feel pain in your chest when you do physical activity?" },
    { key: "chest_pain_rest", label: "In the past month, have you had chest pain when you were not doing physical activity?" },
    { key: "dizziness_fainting", label: "Do you lose your balance because of dizziness, or do you ever lose consciousness?" },
    { key: "bone_joint_problem", label: "Do you have a bone or joint problem (e.g. slip disc, back pain, knee injury) that could be made worse by exercise?" },
    { key: "hypertension_meds", label: "Are you currently taking prescribed medicines for blood pressure or a heart condition?" },
    { key: "other_reason", label: "Is there any other reason you should not do physical activity?" },
  ];

  async function openWaiverModal(member) {
    let existing = null;
    try { existing = await api(`/members/${member.id}/waiver`); } catch (e) {}
    const ans = existing && existing.answers ? (typeof existing.answers === "string" ? JSON.parse(existing.answers) : existing.answers) : {};
    const qHtml = PARQ_QUESTIONS.map((q) => `
      <div class="waiver-q">
        <div class="waiver-q-text">${esc(q.label)}</div>
        <label class="waiver-yn"><input type="radio" name="w_${q.key}" value="no" ${ans[q.key] === true ? "" : "checked"}> No</label>
        <label class="waiver-yn"><input type="radio" name="w_${q.key}" value="yes" ${ans[q.key] === true ? "checked" : ""}> Yes</label>
      </div>
    `).join("");
    const body = `
      <div class="card" style="padding:12px;margin-bottom:12px">
        <div class="cell-name">${esc(member.name)}</div>
        <div class="cell-sub">PAR-Q medical readiness. Mark Yes for any item that applies.</div>
        ${existing ? `<div class="cell-sub">Last signed: ${fmtDate(existing.signed_at)}${Number(existing.high_risk) === 1 ? " · <strong style='color:#ef4444'>High risk</strong>" : ""}</div>` : ""}
      </div>
      <div class="waiver-qs">${qHtml}</div>
      <div style="margin-top:12px">
        <div class="cell-sub" style="margin-bottom:6px">Digital signature</div>
        <canvas id="waiverCanvas" width="320" height="120" style="border:1px solid var(--border);border-radius:8px;background:#fff;touch-action:none;width:100%"></canvas>
        <div style="margin-top:6px;display:flex;gap:8px">
          <button class="btn btn-ghost btn-sm" id="waiverClear">Clear</button>
        </div>
      </div>
    `;
    openModal({ title: "PAR-Q Waiver", subtitle: member.name, body, footer: `<button class="btn btn-primary" id="waiverSave">Save Waiver</button>` });
    setTimeout(() => {
      const canvas = document.getElementById("waiverCanvas");
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.strokeStyle = "#111";
      let drawing = false;
      let hasInk = false;
      const pos = (e) => {
        const r = canvas.getBoundingClientRect();
        const src = e.touches ? e.touches[0] : e;
        return { x: (src.clientX - r.left) * (canvas.width / r.width), y: (src.clientY - r.top) * (canvas.height / r.height) };
      };
      const start = (e) => { drawing = true; const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); e.preventDefault(); };
      const move = (e) => { if (!drawing) return; const p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); hasInk = true; e.preventDefault(); };
      const end = () => { drawing = false; };
      canvas.addEventListener("mousedown", start);
      canvas.addEventListener("mousemove", move);
      canvas.addEventListener("mouseup", end);
      canvas.addEventListener("mouseleave", end);
      canvas.addEventListener("touchstart", start, { passive: false });
      canvas.addEventListener("touchmove", move, { passive: false });
      canvas.addEventListener("touchend", end);
      document.getElementById("waiverClear").onclick = () => { ctx.clearRect(0, 0, canvas.width, canvas.height); hasInk = false; };
      document.getElementById("waiverSave").onclick = async () => {
        const answers = {};
        for (const q of PARQ_QUESTIONS) {
          const sel = document.querySelector(`input[name="w_${q.key}"]:checked`);
          answers[q.key] = sel && sel.value === "yes";
        }
        const signature = hasInk ? canvas.toDataURL("image/png") : null;
        try {
          const res = await api(`/members/${member.id}/waiver`, { method: "POST", body: { answers, signature } });
          closeModal();
          toast(res.high_risk ? "Waiver saved. Member flagged HIGH RISK." : "Waiver saved.", res.high_risk ? "warn" : "ok");
          renderMembers();
        } catch (e) { toast(e.message, "err"); }
      };
    }, 50);
  }

  async function openBadgesModal(member) {
    let rows;
    try {
      rows = await api(`/members/${member.id}/badges`);
    } catch (e) {
      return toast(e.message, "err");
    }
    const body = `
      <div class="card" style="padding:12px;margin-bottom:12px">
        <div class="cell-name">${esc(member.name)}</div>
        <div class="cell-sub">${rows.length} badge${rows.length === 1 ? "" : "s"} earned</div>
      </div>
      <div class="exp-list" style="max-height:260px;overflow:auto">
        ${rows.length ? rows.map((b) => `<div class="exp-row"><div class="exp-info"><div class="exp-name">${esc(b.icon || "🏅")} ${esc(b.name)}</div><div class="exp-sub">${esc(b.description || "")} · ${fmtDate(b.awarded_on)}</div></div></div>`).join("") : `<div class="empty-mini">No badges yet. Check in, refer members, or complete challenges to earn badges.</div>`}
      </div>
    `;
    openModal({ title: "Badges", subtitle: member.name, body });
  }

  async function openAiCoachModal(member) {
    const body = `
      <div class="card" style="padding:12px;margin-bottom:12px">
        <div class="cell-name">${esc(member.name)}</div>
        <div class="cell-sub">Generate an AI workout + diet plan and save it to this member.</div>
      </div>
      <form id="aicoach-form" class="form">
        <div class="form-row">
          <label class="field"><span>Goal</span>
            <select class="input select" name="goal">
              <option value="general_fitness">General fitness</option>
              <option value="weight_loss">Weight loss</option>
              <option value="muscle_gain">Muscle gain</option>
              <option value="strength">Strength</option>
              <option value="endurance">Endurance</option>
            </select>
          </label>
          <label class="field"><span>Level</span>
            <select class="input select" name="level">
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </label>
        </div>
        <button type="submit" class="btn btn-primary">Generate Plan</button>
      </form>
      <div id="aicoach-result" style="margin-top:12px"></div>
    `;
    const modal = openModal({ title: "AI Coach", subtitle: member.name, body });
    const form = $("#aicoach-form", modal);
    const result = $("#aicoach-result", modal);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      result.innerHTML = `<div class="empty-mini">Generating plan…</div>`;
      try {
        const r = await api("/ai/coach", { method: "POST", body: { member_id: member.id, goal: String(fd.get("goal")), level: String(fd.get("level")) } });
        result.innerHTML = `<div class="card" style="padding:12px;white-space:pre-wrap;font-size:13px">${esc(r.content)}</div>`;
        toast("AI plan saved to member.", "ok");
      } catch (err) {
        result.innerHTML = `<div class="empty-mini">${esc(err.message)}</div>`;
        toast(err.message, "err");
      }
    });
  }

  async function openAiReminderModal(member) {
    const modal = openModal({ title: "AI Renewal Message", subtitle: member.name, body: `<div id="aimsg-body" class="empty-mini">Generating message…</div>` });
    try {
      const r = await api(`/ai/reminder/${member.id}`, { method: "POST" });
      const body = $("#aimsg-body", modal);
      if (body) body.innerHTML = `<div class="card" style="padding:12px;white-space:pre-wrap;font-size:13px">${esc(r.content)}</div>
        <div class="modal-actions" style="justify-content:flex-start;margin-top:10px">
          <button class="btn btn-ghost btn-sm" id="aimsg-copy">Copy</button>
        </div>`;
      const copyBtn = $("#aimsg-copy", modal);
      if (copyBtn) copyBtn.addEventListener("click", () => { navigator.clipboard.writeText(r.content); toast("Copied.", "ok"); });
    } catch (e) {
      const body = $("#aimsg-body", modal);
      if (body) body.innerHTML = `<div class="empty-mini">${esc(e.message)}</div>`;
      toast(e.message, "err");
    }
  }

  async function openRenewModal(member) {
    let plans;
    try {
      plans = await api("/plans");
    } catch (e) {
      return toast(e.message, "err");
    }
    if (!plans.length) return toast("Add a membership plan first.", "err");
    const today = todayISO();
    const defaultStart = member.eff_status === "active" && member.expiry_date >= today ? member.expiry_date : today;
    const usable = plans.filter((p) => p.active || p.id === member.plan_id);

    const body = `
      <form id="renew-form" class="form">
        <div class="renew-member">
          ${avatar(member.name)}
          <div>
            <div class="rw-name">${esc(member.name)}</div>
            <div class="rw-sub">Current plan: ${esc(member.plan_name || "None")} · Expires ${fmtDate(member.expiry_date)}</div>
          </div>
        </div>
        <div class="form-row">
          <label class="field"><span>New plan *</span>
            <select class="input select" name="plan_id" required>
              ${usable.map((p) => `<option value="${p.id}" ${p.id === member.plan_id ? "selected" : ""}>${esc(p.name)} — ${fmtMoney(p.price)}</option>`).join("")}
            </select>
          </label>
          <label class="field"><span>Start from *</span><input class="input" type="date" name="start_date" required value="${defaultStart}" /></label>
        </div>
        <div class="form-row">
          <label class="field"><span>Payment method *</span>
            <select class="input select" name="method">${["Cash", "UPI", "Card", "Bank"].map((m) => `<option>${m}</option>`).join("")}</select>
          </label>
          <label class="field"><span>Amount paid now (₹)</span><input class="input" type="number" name="amount_paid" min="0" step="1" placeholder="Leave empty for full price" /></label>
        </div>
        <div class="form-row">
          <label class="field"><span>Discount code</span><input class="input" name="coupon_code" placeholder="Optional — e.g. ABF10" style="text-transform:uppercase" /></label>
          <label class="field"><span>Note</span><input class="input" name="note" placeholder="Optional" /></label>
        </div>
        <div class="renew-summary" id="renew-summary"></div>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" data-cancel>Cancel</button>
          <button type="submit" class="btn btn-primary">${ic.check} Renew &amp; Record Payment</button>
        </div>
      </form>`;

    const modal = openModal({ title: "Renew Membership", subtitle: "Extend the plan and record the payment", body });
    const form = $("#renew-form", modal);
    const planSel = $("[name=plan_id]", form);
    const startInput = $("[name=start_date]", form);
    const summary = $("#renew-summary", form);
    const updateSummary = () => {
      const plan = plans.find((p) => p.id === Number(planSel.value));
      if (!plan || !startInput.value) {
        summary.innerHTML = "";
        return;
      }
      summary.innerHTML = `<div><span>New expiry</span><strong>${fmtDate(addMonths(startInput.value, plan.duration_months))}</strong></div>
        <div><span>Amount due</span><strong class="red">${fmtMoney(plan.price)}</strong></div>`;
    };
    planSel.addEventListener("change", updateSummary);
    startInput.addEventListener("input", updateSummary);
    updateSummary();

    $("[data-cancel]", form).addEventListener("click", closeModal);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      try {
        const res = await api(`/members/${member.id}/renew`, {
          method: "POST",
          body: {
            plan_id: Number(fd.get("plan_id")),
            start_date: String(fd.get("start_date") || ""),
            method: String(fd.get("method") || "Cash"),
            note: String(fd.get("note") || "").trim(),
            amount_paid: String(fd.get("amount_paid") ?? "").trim() === "" ? undefined : Number(fd.get("amount_paid")),
            coupon_code: String(fd.get("coupon_code") || "").trim() || undefined,
          },
        });
        closeModal();
        toast(`Renewed until ${fmtDate(res.member.expiry_date)} · ${res.invoice_no}`);
        await render();
      } catch (err) {
        toast(err.message, "err");
      }
    });
  }

  /* ============================== PAYMENTS ============================= */
  async function renderPayments() {
    const canAdd = !!state.caps.manage_payments;
    const showExpenses = !isMember();
    const showDues = canAdd;
    setTopbar("Payments", longDate(), canAdd ? `<button class="btn btn-primary" id="add-payment">${ic.plus} Record Payment</button>` : "");
    $("#page").innerHTML = `
      ${
        showDues
          ? `<section class="card" id="dues-card">
              <div class="card-head"><h3 class="card-title">Pending Dues</h3><span class="chip" id="dues-chip">Balances to collect</span></div>
              <div id="dues-list"></div>
            </section>`
          : ""
      }
      <section class="card">
        ${
          isMember()
            ? `<div class="card-head"><h3 class="card-title">My Payments</h3><div class="toolbar-info" id="payment-totals"></div></div>`
            : `<div class="toolbar">
                <div class="search">${ic.search}<input id="payment-search" class="input" placeholder="Search invoice, member or note..." /></div>
                <div class="toolbar-info" id="payment-totals"></div>
              </div>`
        }
        <div id="payments-table"></div>
      </section>
      ${
        showExpenses
          ? `<section class="card" id="expenses-card">
              <div class="card-head">
                <h3 class="card-title">Expenses</h3>
                <div class="row-actions"><span class="toolbar-info" id="expense-totals"></span>${canAdd ? `<button class="btn btn-primary btn-sm" id="add-expense">${ic.plus} Add Expense</button>` : ""}</div>
              </div>
              <div id="expenses-table"></div>
            </section>`
          : ""
      }`;

    const refresh = async () => {
      const searchEl = $("#payment-search");
      const q = searchEl ? searchEl.value.trim() : "";
      state.payments = await api("/payments" + (q ? "?search=" + encodeURIComponent(q) : ""));
      renderPaymentsTable(state.payments);
    };
    const refreshExpenses = async () => {
      if (!showExpenses) return;
      const rows = await api("/expenses");
      renderExpensesTable(rows);
    };

    const searchEl = $("#payment-search");
    if (searchEl) {
      let timer;
      searchEl.addEventListener("input", () => {
        clearTimeout(timer);
        timer = setTimeout(refresh, 180);
      });
    }
    const addBtn = $("#add-payment");
    if (addBtn) addBtn.addEventListener("click", openPaymentModal);
    $("#payments-table").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-receipt]");
      if (!btn) return;
      const p = state.payments.find((x) => x.id === Number(btn.dataset.receipt));
      if (p) openReceiptModal(p);
    });
    if (showExpenses) {
      const addExp = $("#add-expense");
      if (addExp) addExp.addEventListener("click", () => openExpenseModal());
      $("#expenses-table").addEventListener("click", (e) => {
        const btn = e.target.closest("[data-del-expense]");
        if (!btn) return;
        const row = state.expenses.find((x) => x.id === Number(btn.dataset.delExpense));
        if (!row) return;
        confirmModal({
          title: "Delete Expense",
          message: `Delete expense <strong>${esc(row.title)}</strong> of ${fmtMoney(row.amount)}?`,
          confirmLabel: "Delete Expense",
          onConfirm: async () => {
            await api(`/expenses/${row.id}`, { method: "DELETE" });
            closeModal();
            toast("Expense deleted.");
            await render();
          },
        });
      });
    }
    const refreshDues = async () => {
      if (!showDues) return;
      const members = await api("/members");
      const due = members.filter((m) => Number(m.balance) > 0);
      const box = $("#dues-list");
      const chip = $("#dues-chip");
      if (!box) return;
      const totalDue = due.reduce((s, m) => s + Number(m.balance || 0), 0);
      if (chip) chip.textContent = due.length ? `${fmtMoney(totalDue)} from ${due.length} member${due.length === 1 ? "" : "s"}` : "All clear";
      box.innerHTML = due.length
        ? `<div class="table-wrap"><table class="table">
            <thead><tr><th>Member</th><th>Phone</th><th>Plan</th><th class="ta-right">Balance</th><th class="ta-right"></th></tr></thead>
            <tbody>${due
              .map(
                (m) => `<tr>
                  <td><div class="member-cell">${avatar(m.name)}<span class="cell-name">${esc(m.name)}</span></div></td>
                  <td class="nowrap">${esc(m.phone || "—")}</td>
                  <td>${esc(m.plan_name || "—")}</td>
                  <td class="ta-right amount-cell neg">${fmtMoney(m.balance)}</td>
                  <td class="ta-right"><button class="btn btn-primary btn-sm" data-collect="${m.id}">Collect</button></td>
                </tr>`,
              )
              .join("")}</tbody>
          </table></div>`
        : `<div class="empty-mini">No pending dues. Every member is paid up.</div>`;
      box.onclick = (e) => {
        const btn = e.target.closest("[data-collect]");
        if (!btn) return;
        const m = due.find((x) => x.id === Number(btn.dataset.collect));
        if (m) openCollectModal(m);
      };
    };
    await Promise.all([refresh(), refreshExpenses(), refreshDues()]);
  }

  function openCollectModal(member) {
    const modal = openModal({
      title: "Collect Balance",
      subtitle: `${member.name} · pending due ${fmtMoney(member.balance)}`,
      body: `<form id="collect-form" class="form">
        <div class="form-row">
          <label class="field"><span>Amount to collect (₹) *</span><input class="input" type="number" name="amount" min="1" max="${Number(member.balance)}" step="1" required value="${Number(member.balance)}" /></label>
          <label class="field"><span>Payment method *</span><select class="input select" name="method">${["Cash", "UPI", "Card", "Bank"].map((m) => `<option>${m}</option>`).join("")}</select></label>
        </div>
        <label class="field"><span>Note</span><input class="input" name="note" placeholder="Optional" /></label>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">${ic.check} Record Payment</button></div>
      </form>`,
    });
    const form = $("#collect-form", modal);
    $("[data-cancel]", form).addEventListener("click", closeModal);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      try {
        const res = await api(`/members/${member.id}/collect`, {
          method: "POST",
          body: {
            amount: Number(fd.get("amount")),
            method: String(fd.get("method") || "Cash"),
            note: String(fd.get("note") || "").trim(),
          },
        });
        closeModal();
        toast(`Balance collected · ${res.invoice_no}`);
        await render();
      } catch (err) {
        toast(err.message, "err");
      }
    });
  }

  function renderExpensesTable(rows) {
    state.expenses = rows;
    const totals = $("#expense-totals");
    const table = $("#expenses-table");
    if (!totals || !table) return;
    const total = rows.reduce((s, r) => s + Number(r.amount || 0), 0);
    totals.innerHTML = `<strong>${fmtMoney(total)}</strong> spent · ${rows.length} record${rows.length === 1 ? "" : "s"} &nbsp;`;
    if (!rows.length) {
      table.innerHTML = `<div class="empty-state">${ic.wallet}<h3>No expenses yet</h3><p>Add rent, salary, electricity and repair costs to see your net profit in Insights.</p></div>`;
      return;
    }
    const canDel = !!state.caps.manage_payments;
    table.innerHTML = `<div class="table-wrap"><table class="table">
      <thead><tr><th>Date</th><th>Expense</th><th>Category</th><th>Method</th><th>Note</th><th class="ta-right">Amount</th>${canDel ? "<th></th>" : ""}</tr></thead>
      <tbody>${rows
        .map(
          (x) => `<tr>
            <td class="nowrap">${fmtDate(x.date)}</td>
            <td><div class="cell-name">${esc(x.title)}</div></td>
            <td>${esc(x.category || "—")}</td>
            <td><span class="chip">${esc(x.method)}</span></td>
            <td><span class="muted">${esc(x.note || "—")}</span></td>
            <td class="ta-right amount-cell neg">−${fmtMoney(x.amount)}</td>
            ${canDel ? `<td class="ta-right"><button class="icon-btn danger" data-del-expense="${x.id}" title="Delete expense" aria-label="Delete expense">${ic.trash}</button></td>` : ""}
          </tr>`,
        )
        .join("")}</tbody>
    </table></div>`;
  }

  function openExpenseModal() {
    const cats = ["Rent", "Salary", "Electricity", "Maintenance", "Equipment", "Marketing", "Supplies", "Other"];
    const modal = openModal({
      title: "Add Expense",
      subtitle: "Money paid out of the gym",
      body: `<form id="expense-form" class="form">
        <label class="field"><span>Expense title *</span><input class="input" name="title" required placeholder="e.g. Electricity bill" /></label>
        <div class="form-row">
          <label class="field"><span>Category</span><select class="input select" name="category">${cats.map((c) => `<option>${c}</option>`).join("")}</select></label>
          <label class="field"><span>Amount (₹) *</span><input class="input" type="number" name="amount" min="1" step="1" required placeholder="e.g. 4200" /></label>
        </div>
        <div class="form-row">
          <label class="field"><span>Paid by *</span><select class="input select" name="method">${["Cash", "UPI", "Card", "Bank"].map((m) => `<option>${m}</option>`).join("")}</select></label>
          <label class="field"><span>Date *</span><input class="input" type="date" name="date" required value="${todayISO()}" /></label>
        </div>
        <label class="field"><span>Note</span><input class="input" name="note" placeholder="Optional" /></label>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">Save Expense</button></div>
      </form>`,
    });
    const form = $("#expense-form", modal);
    $("[data-cancel]", form).addEventListener("click", closeModal);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      try {
        await api("/expenses", {
          method: "POST",
          body: {
            title: String(fd.get("title") || "").trim(),
            category: String(fd.get("category") || ""),
            amount: Number(fd.get("amount")),
            method: String(fd.get("method") || "Cash"),
            date: String(fd.get("date") || ""),
            note: String(fd.get("note") || "").trim(),
          },
        });
        closeModal();
        toast("Expense added.");
        await render();
      } catch (err) {
        toast(err.message, "err");
      }
    });
  }

  function renderPaymentsTable(rows) {
    const totals = $("#payment-totals");
    const table = $("#payments-table");
    const total = rows.reduce((s, r) => s + Number(r.amount || 0), 0);
    if (totals) totals.innerHTML = `<strong>${fmtMoney(total)}</strong> collected · ${rows.length} payment${rows.length === 1 ? "" : "s"}`;

    if (!rows.length) {
      table.innerHTML = `<div class="empty-state">${ic.card}<h3>No payments found</h3><p>${state.caps.manage_payments ? "Record a payment, or change your search." : "Your payments will show here."}</p>${state.caps.manage_payments ? `<button class="btn btn-primary" id="empty-add-payment">${ic.plus} Record Payment</button>` : ""}</div>`;
      const b = $("#empty-add-payment");
      if (b) b.addEventListener("click", openPaymentModal);
      return;
    }

    table.innerHTML = `<div class="table-wrap"><table class="table">
      <thead><tr><th>Invoice</th>${isMember() ? "" : "<th>Member</th>"}<th>Date</th><th>Method</th><th>Note</th><th class="ta-right">Amount</th><th class="ta-right">Receipt</th></tr></thead>
      <tbody>${rows
        .map(
          (p) => `<tr>
            <td><span class="invoice-no">${esc(p.invoice_no)}</span></td>
            ${isMember() ? "" : `<td><div class="member-cell">${avatar(p.member_name)}<div><div class="cell-name">${esc(p.member_name)}</div><div class="cell-sub">${esc(p.member_phone || "")}</div></div></div></td>`}
            <td class="nowrap">${fmtDate(p.date)}</td>
            <td><span class="chip">${esc(p.method)}</span></td>
            <td><span class="muted">${esc(p.note || "—")}</span></td>
            <td class="ta-right amount-cell">${fmtMoney(p.amount)}</td>
            <td class="ta-right"><button class="icon-btn" data-receipt="${p.id}" title="Receipt" aria-label="Receipt">${ic.printer}</button></td>
          </tr>`,
        )
        .join("")}</tbody>
    </table></div>`;
  }

  function openReceiptModal(p) {
    const g = state.gym;
    const modal = openModal({
      title: "Payment Receipt",
      subtitle: `${p.invoice_no} · ${fmtDate(p.date)}`,
      body: `<div class="receipt-print">
        <div class="receipt-head">
          <div><img src="/logo.png" alt="" class="receipt-logo" /><div class="receipt-gym">${esc(g.gym_name || "Gym")}</div><div class="receipt-meta">${esc(g.address || "")}</div><div class="receipt-meta">${esc(g.phone || "")}</div></div>
          <div class="receipt-right"><div class="receipt-label">RECEIPT</div><div class="receipt-no">${esc(p.invoice_no)}</div></div>
        </div>
        <div class="receipt-rows">
          <div><span>Received from</span><strong>${esc(p.member_name || "")}</strong></div>
          <div><span>Date</span><strong>${fmtDate(p.date)}</strong></div>
          <div><span>Payment method</span><strong>${esc(p.method)}</strong></div>
          ${p.received_by ? `<div><span>Received by</span><strong>${esc(p.received_by)}</strong></div>` : ""}
        </div>
        <table class="receipt-table"><thead><tr><th>Description</th><th>Amount</th></tr></thead>
          <tbody><tr><td>${esc(p.note || "Gym membership payment")}</td><td>${fmtMoney(p.amount)}</td></tr></tbody>
          <tfoot><tr><td>Total paid</td><td>${fmtMoney(p.amount)}</td></tr></tfoot>
        </table>
        <div class="receipt-foot">Thank you for training with us. · ${esc(g.gym_name || "")}</div>
      </div>
      <div class="modal-actions"><button type="button" class="btn btn-ghost" data-close2>Close</button>${p.member_email ? `<button type="button" class="btn btn-ghost" id="receipt-email-btn">${ic.mail} Email Receipt</button>` : ""}<a class="btn btn-ghost" href="/api/payments/${p.id}/receipt.pdf" download="receipt-${p.invoice_no}.pdf">Download PDF</a><button type="button" class="btn btn-primary" id="receipt-print-btn">${ic.printer} Print</button></div>`,
    });
    $("[data-close2]", modal).addEventListener("click", closeModal);
    $("#receipt-print-btn", modal).addEventListener("click", () => window.print());
    const emailBtn = $("#receipt-email-btn", modal);
    if (emailBtn) {
      emailBtn.addEventListener("click", () => {
        openEmailModal({
          title: "Email Receipt",
          subtitle: `${p.invoice_no} · ${esc(p.member_name || "")}`,
          to: p.member_email,
          subject: `Payment receipt ${p.invoice_no} — ${g.gym_name || "Gym"}`,
          message: `Hello ${p.member_name || ""},\n\nThank you for your payment. Here is your receipt.\n\nReceipt: ${p.invoice_no}\nDate: ${fmtDate(p.date)}\nMember: ${p.member_name || ""}\nAmount paid: ${fmtMoney(p.amount)}\nPayment method: ${p.method}\nNote: ${p.note || "Gym membership payment"}\n\n— ${g.gym_name || "Gym"}\n${g.phone || ""}${g.address ? "\n" + g.address : ""}`,
        });
      });
    }
  }

  async function openPaymentModal() {
    let members;
    try {
      members = await api("/members");
    } catch (e) {
      return toast(e.message, "err");
    }
    if (!members.length) return toast("Add a member first.", "err");

    const body = `
      <form id="payment-form" class="form">
        <label class="field"><span>Member *</span>
          <select class="input select" name="member_id" required>
            ${members.map((m) => `<option value="${m.id}">${esc(m.name)} — ${esc(m.phone)}</option>`).join("")}
          </select>
        </label>
        <div class="form-row">
          <label class="field"><span>Amount (₹) *</span><input class="input" type="number" name="amount" min="1" step="1" required placeholder="1500" /></label>
          <label class="field"><span>Method *</span>
            <select class="input select" name="method">${["Cash", "UPI", "Card", "Bank"].map((m) => `<option>${m}</option>`).join("")}</select>
          </label>
        </div>
        <div class="form-row">
          <label class="field"><span>Date *</span><input class="input" type="date" name="date" required value="${todayISO()}" /></label>
          <label class="field"><span>Note</span><input class="input" name="note" placeholder="Optional" /></label>
        </div>
        <div id="upi-qr-box" class="empty-mini" style="display:none"></div>
        <div class="modal-actions">
          <button type="button" class="btn btn-ghost" id="upi-qr-btn">${ic.qr || ic.printer} UPI QR</button>
          <button type="button" class="btn btn-ghost" data-cancel>Cancel</button>
          <button type="submit" class="btn btn-primary">Save Payment</button>
        </div>
      </form>`;

    const modal = openModal({ title: "Record Payment", subtitle: "Add a payment to the ledger", body });
    const form = $("#payment-form", modal);
    const memberSel = $("[name=member_id]", form);
    const amountInput = $("[name=amount]", form);
    const fillAmount = () => {
      const m = members.find((x) => x.id === Number(memberSel.value));
      if (m && m.plan_price != null) amountInput.value = m.plan_price;
    };
    memberSel.addEventListener("change", fillAmount);
    fillAmount();

    const upiBtn = $("#upi-qr-btn", modal);
    const upiBox = $("#upi-qr-box", modal);
    if (upiBtn) {
      upiBtn.addEventListener("click", async () => {
        const amt = Number(amountInput.value);
        if (!(amt > 0)) return toast("Enter an amount first.", "err");
        const m = members.find((x) => x.id === Number(memberSel.value));
        try {
          const r = await api(`/upi/qr?amount=${amt}&member=${encodeURIComponent(m ? m.name : "")}`);
          upiBox.style.display = "block";
          upiBox.innerHTML = `<img src="${r.qr}" alt="UPI QR" style="width:220px;height:220px;border-radius:12px" /><div class="muted" style="margin-top:8px;font-size:12px">Scan to pay ${fmtMoney(amt)} to ${esc(r.upi_id)}</div>`;
        } catch (e) {
          toast(e.message, "err");
        }
      });
    }

    $("[data-cancel]", form).addEventListener("click", closeModal);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      try {
        const res = await api("/payments", {
          method: "POST",
          body: {
            member_id: Number(fd.get("member_id")),
            amount: Number(fd.get("amount")),
            method: String(fd.get("method") || "Cash"),
            date: String(fd.get("date") || ""),
            note: String(fd.get("note") || "").trim(),
          },
        });
        closeModal();
        toast(`Payment recorded · ${res.invoice_no}`);
        await render();
      } catch (err) {
        toast(err.message, "err");
      }
    });
  }

  /* ============================= ATTENDANCE =========================== */
  async function renderAttendance() {
    setTopbar("Attendance", longDate(), "");

    if (isMember()) {
      const data = await api("/attendance");
      const rows = data.records.length
        ? `<div class="table-wrap"><table class="table">
            <thead><tr><th>Date</th><th>Check-In</th><th>Check-Out</th><th class="ta-right">Status</th></tr></thead>
            <tbody>${data.records
              .map(
                (r) => `<tr>
                  <td class="nowrap">${fmtDate(r.date)}</td>
                  <td><span class="time-chip">${esc(r.check_in)}</span></td>
                  <td>${r.check_out ? `<span class="time-chip">${esc(r.check_out)}</span>` : `<span class="muted">—</span>`}</td>
                  <td class="ta-right">${r.check_out ? pill("inactive", "Checked out") : pill("active", "Inside")}</td>
                </tr>`,
              )
              .join("")}</tbody>
          </table></div>`
        : `<div class="empty-state">${ic.calendarCheck}<h3>No visits yet</h3><p>Your gym check-ins will show here.</p></div>`;
      $("#page").innerHTML = `
        <section class="card">
          <div class="card-head"><h3 class="card-title">My Attendance</h3><span class="checkin-stat"><span class="dot-live"></span>${data.total} visit${data.total === 1 ? "" : "s"} today · ${data.inside} inside now</span></div>
          ${rows}
        </section>`;
      return;
    }

    const [data, members] = await Promise.all([api("/attendance"), api("/members")]);
    const canManage = !!state.caps.manage_attendance;
    const options = members.length
      ? `<option value="" disabled selected>Select a member...</option>` +
        members
          .map(
            (m) =>
              `<option value="${m.id}" ${m.eff_status !== "active" ? "disabled" : ""}>${esc(m.name)} — ${esc(m.plan_name || "No plan")}${m.eff_status !== "active" ? " (" + cap(m.eff_status) + ")" : ""}</option>`,
          )
          .join("")
      : `<option value="" disabled selected>No members yet</option>`;

    const tableHtml = data.records.length
      ? `<div class="table-wrap"><table class="table">
          <thead><tr><th>Member</th><th>Check-In</th><th>Check-Out</th><th class="ta-right">Status</th></tr></thead>
          <tbody>${data.records
            .map(
              (r) => `<tr>
                <td><div class="member-cell">${avatar(r.member_name)}<div><div class="cell-name">${esc(r.member_name)}</div><div class="cell-sub">${esc(r.member_phone || "")}</div></div></div></td>
                <td class="nowrap"><span class="time-chip">${esc(r.check_in)}</span></td>
                <td class="nowrap">${r.check_out ? `<span class="time-chip">${esc(r.check_out)}</span>` : `<span class="muted">—</span>`}</td>
                <td class="ta-right">${r.check_out ? pill("inactive", "Checked out") : canManage ? `<button class="btn btn-ghost btn-sm" data-checkout="${r.id}">Check Out</button>` : pill("active", "Inside")}</td>
              </tr>`,
            )
            .join("")}</tbody>
        </table></div>`
      : `<div class="empty-state">${ic.calendarCheck}<h3>No check-ins today</h3><p>Use the quick check-in bar above to check in your first member.</p></div>`;

    $("#page").innerHTML = `
      ${
        canManage
          ? `<section class="card">
              <div class="checkin-top">
                <div>
                  <h3 class="card-title">Quick Check-In</h3>
                  <p class="card-sub">Select a member, or scan their QR pass at the desk.</p>
                </div>
                <div class="checkin-stat"><span class="dot-live"></span><strong>${data.inside}</strong>&nbsp;inside now <span class="sep">·</span> ${data.total} check-in${data.total === 1 ? "" : "s"} today</div>
              </div>
              <form id="checkin-form" class="checkin-form">
                <select id="checkin-member" class="input select" required aria-label="Select member">${options}</select>
                <button type="submit" class="btn btn-primary">${ic.check} Check In</button>
              </form>
              <form id="qr-form" class="checkin-form qr-form">
                <input id="qr-token" class="input" placeholder="Or scan / paste a member pass code and press Enter" autocomplete="off" aria-label="Pass code" />
                <button type="submit" class="btn btn-ghost">${ic.qr} QR Check-In</button>
              </form>
            </section>`
          : ""
      }
      <section class="card">
        <div class="card-head"><h3 class="card-title">Today's Check-Ins</h3><span class="chip">${fmtDate(data.date)}</span></div>
        ${tableHtml}
      </section>`;

    const checkinForm = $("#checkin-form");
    if (checkinForm) {
      checkinForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const sel = $("#checkin-member");
        if (!sel.value) return toast("Select a member first.", "err");
        try {
          await api("/attendance/checkin", { method: "POST", body: { member_id: Number(sel.value) } });
          toast("Checked in.");
          await render();
        } catch (err) {
          toast(err.message, "err");
        }
      });
      $("#qr-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const input = $("#qr-token");
        const token = input.value.trim();
        if (!token) return toast("Enter or scan a pass code.", "err");
        try {
          await api("/attendance/qr", { method: "POST", body: { token } });
          toast("Checked in via QR pass.");
          await render();
        } catch (err) {
          toast(err.message, "err");
        }
      });
    }
    $$("section", $("#page")).forEach((section) => {
      section.addEventListener("click", async (e) => {
        const btn = e.target.closest("[data-checkout]");
        if (!btn) return;
        try {
          await api(`/attendance/${btn.dataset.checkout}/checkout`, { method: "POST" });
          toast("Checked out.");
          await render();
        } catch (err) {
          toast(err.message, "err");
        }
      });
    });
  }

  /* ============================== TRAINING ============================ */
  async function renderMemberTraining() {
    setTopbar("Classes & PT", longDate(), `<button class="btn btn-primary" id="request-pt">${ic.plus} Request PT</button>`);
    const [trainers, classes, bookingsData, pt] = await Promise.all([
      api("/trainers"),
      api("/classes"),
      api("/bookings"),
      api("/pt"),
    ]);
    const activeTrainers = trainers.filter((t) => t.active);
    const classesTable = classes.length
      ? `<div class="table-wrap"><table class="table">
          <thead><tr><th>Class</th><th>Trainer</th><th>When</th><th>Slots</th><th class="ta-right"></th></tr></thead>
          <tbody>${classes
            .map(
              (c) => `<tr>
                <td><div class="cell-name">${esc(c.name)}</div>${Number(c.my_booked) > 0 ? `<div class="cell-sub">Booked for today</div>` : ""}</td>
                <td>${esc(c.trainer_name || "—")}</td>
                <td class="nowrap"><span class="chip">${DAYS[c.day_of_week]} · ${esc(c.time)}</span></td>
                <td><span class="${Number(c.booked_today) >= Number(c.capacity) ? "warn" : ""}">${c.capacity - Number(c.booked_today)} left today</span></td>
                <td class="ta-right"><button class="btn btn-primary btn-sm" data-m-book="${c.id}">Book</button></td>
              </tr>`,
            )
            .join("")}</tbody>
        </table></div>`
      : `<div class="empty-mini">No classes scheduled yet.</div>`;
    const myBookings = bookingsData.bookings.length
      ? bookingsData.bookings
          .map(
            (b) => `<div class="exp-row">
              <div class="exp-info"><div class="exp-name">${esc(b.class_name)}</div><div class="exp-sub">${fmtDate(b.date)} · ${esc(b.time)}${b.trainer_name ? " · " + esc(b.trainer_name) : ""}</div></div>
              <button class="btn btn-ghost btn-sm" data-m-cancel-booking="${b.id}">Cancel</button>
            </div>`,
          )
          .join("")
      : `<div class="empty-mini">No class bookings yet.</div>`;
    const ptRows = pt.length
      ? `<div class="table-wrap"><table class="table">
          <thead><tr><th>Trainer</th><th>When</th><th>Status</th><th class="ta-right"></th></tr></thead>
          <tbody>${pt
            .map(
              (s) => `<tr>
                <td>${esc(s.trainer_name || "Any trainer")}</td>
                <td class="nowrap">${fmtDate(s.date)} · ${esc(s.time)}</td>
                <td>${pill(s.status === "done" ? "active" : s.status === "cancelled" ? "inactive" : "frozen", cap(s.status))}</td>
                <td class="ta-right">${s.status === "requested" || s.status === "scheduled" ? `<button class="btn btn-ghost btn-sm" data-m-cancel-pt="${s.id}">Cancel</button>` : ""}</td>
              </tr>`,
            )
            .join("")}</tbody>
        </table></div>`
      : `<div class="empty-mini">No PT sessions yet. Tap “Request PT” to ask for a trainer.</div>`;
    const trainerList = activeTrainers.length
      ? `<div class="exp-list" style="margin-bottom:14px">${activeTrainers
          .map(
            (t) => `<div class="exp-row">${avatar(t.name)}<div class="exp-info"><div class="exp-name">${esc(t.name)}</div><div class="exp-sub">${esc(t.specialty || "Trainer")}${t.phone ? " · " + esc(t.phone) : ""}</div></div></div>`,
          )
          .join("")}</div>`
      : "";
    $("#page").innerHTML = `<div id="member-training">
      <section class="card">
        <div class="card-head"><h3 class="card-title">Class Schedule</h3><span class="chip">Book a slot</span></div>
        ${classesTable}
      </section>
      <section class="grid-2">
        <div class="card">
          <div class="card-head"><h3 class="card-title">My Bookings</h3><span class="chip">${bookingsData.bookings.length}</span></div>
          <div class="exp-list">${myBookings}</div>
        </div>
        <div class="card">
          <div class="card-head"><h3 class="card-title">Personal Training</h3><a class="card-link" href="#" id="request-pt-2">Request a session</a></div>
          ${ptRows}
        </div>
      </section>
      <section class="card">
        <div class="card-head"><h3 class="card-title">Trainers</h3></div>
        ${trainerList || `<div class="empty-mini">No trainers yet.</div>`}
      </section>
    </div>`;

    const openRequestModal = () => {
      const modal = openModal({
        title: "Request Personal Training",
        subtitle: "Ask for a trainer and a time",
        body: `<form id="pt-request-form" class="form">
          <div class="form-row">
            <label class="field"><span>Trainer</span><select class="input select" name="trainer_id">${options(activeTrainers.map((t) => ({ value: t.id, label: `${t.name}${t.specialty ? " · " + t.specialty : ""}` })), "", "Any trainer")}</select></label>
            <label class="field"><span>Date *</span><input class="input" type="date" name="date" required value="${todayISO()}" /></label>
          </div>
          <div class="form-row">
            <label class="field"><span>Time *</span><input class="input" type="time" name="time" required value="07:00" /></label>
            <label class="field"><span>Note</span><input class="input" name="notes" placeholder="Optional — your goal or preferred time" /></label>
          </div>
          <p class="cell-sub">The gym will confirm the session and the fee at the front desk.</p>
          <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">Send Request</button></div>
        </form>`,
      });
      const form = $("#pt-request-form", modal);
      $("[data-cancel]", form).addEventListener("click", closeModal);
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        try {
          await api("/pt", {
            method: "POST",
            body: {
              trainer_id: fd.get("trainer_id") ? Number(fd.get("trainer_id")) : null,
              date: String(fd.get("date") || ""),
              time: String(fd.get("time") || "07:00"),
              notes: String(fd.get("notes") || "").trim(),
            },
          });
          closeModal();
          toast("PT request sent. The gym will confirm it.");
          await render();
        } catch (err) {
          toast(err.message, "err");
        }
      });
    };
    $("#request-pt").addEventListener("click", openRequestModal);
    $("#request-pt-2").addEventListener("click", (e) => {
      e.preventDefault();
      openRequestModal();
    });
    const openBookModalM = (cls) => {
      const modal = openModal({
        title: "Book Class",
        subtitle: `${cls.name} · ${DAYS[cls.day_of_week]} ${cls.time}`,
        body: `<form id="m-book-form" class="form">
          <label class="field"><span>Class date *</span><input class="input" type="date" name="date" required value="${todayISO()}" /></label>
          <p class="cell-sub">${cls.trainer_name ? `Trainer: ${esc(cls.trainer_name)} · ` : ""}Capacity: ${cls.capacity}. Today booked: ${cls.booked_today}.</p>
          <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">Book Slot</button></div>
        </form>`,
      });
      const form = $("#m-book-form", modal);
      $("[data-cancel]", form).addEventListener("click", closeModal);
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        try {
          await api(`/classes/${cls.id}/book`, { method: "POST", body: { date: String(fd.get("date") || "") } });
          closeModal();
          toast("Class booked.");
          await render();
        } catch (err) {
          toast(err.message, "err");
        }
      });
    };
    $("#member-training").addEventListener("click", async (e) => {
      const book = e.target.closest("[data-m-book]");
      const cb = e.target.closest("[data-m-cancel-booking]");
      const cp = e.target.closest("[data-m-cancel-pt]");
      try {
        if (book) {
          const c = classes.find((x) => x.id === Number(book.dataset.mBook));
          if (c) openBookModalM(c);
        } else if (cb) {
          await api(`/bookings/${cb.dataset.mCancelBooking}`, { method: "DELETE" });
          toast("Booking cancelled.");
          await render();
        } else if (cp) {
          await api(`/pt/${cp.dataset.mCancelPt}`, { method: "PUT", body: { status: "cancelled" } });
          toast("Session cancelled.");
          await render();
        }
      } catch (err) {
        toast(err.message, "err");
      }
    });
  }

  async function renderTraining() {
    if (isMember()) return renderMemberTraining();
    setTopbar("Training", longDate(), "");
    const canManage = !!state.caps.manage_training;
    const [trainers, classes, bookingsData, pt, members, equipment, tickets] = await Promise.all([
      api("/trainers"),
      api("/classes"),
      api("/bookings"),
      api("/pt"),
      api("/members"),
      api("/equipment"),
      api("/equipment-tickets").catch(() => []),
    ]);
    state.equipment = equipment;
    state.tickets = tickets;

    const trainersTable = trainers.length
      ? `<div class="table-wrap"><table class="table">
          <thead><tr><th>Trainer</th><th>Specialty</th><th>Phone</th><th>Status</th>${canManage ? `<th class="ta-right">Actions</th>` : ""}</tr></thead>
          <tbody>${trainers
            .map(
              (t) => `<tr>
                <td><div class="member-cell">${avatar(t.name)}<span class="cell-name">${esc(t.name)}</span></div></td>
                <td>${esc(t.specialty || "—")}</td>
                <td class="nowrap">${esc(t.phone || "—")}</td>
                <td>${t.active ? pill("active", "Active") : pill("inactive", "Inactive")}</td>
                ${canManage ? `<td class="ta-right"><div class="row-actions"><button class="icon-btn" data-edit-trainer="${t.id}" title="Edit">${ic.edit}</button><button class="icon-btn danger" data-del-trainer="${t.id}" title="Delete">${ic.trash}</button></div></td>` : ""}
              </tr>`,
            )
            .join("")}</tbody>
        </table></div>`
      : `<div class="empty-mini">No trainers yet.</div>`;

    const classesTable = classes.length
      ? `<div class="table-wrap"><table class="table">
          <thead><tr><th>Class</th><th>Trainer</th><th>When</th><th>Booked</th>${canManage ? `<th class="ta-right">Actions</th>` : ""}</tr></thead>
          <tbody>${classes
            .map(
              (c) => `<tr>
                <td><div class="cell-name">${esc(c.name)}</div>${c.active ? "" : `<div class="cell-sub">Hidden</div>`}</td>
                <td>${esc(c.trainer_name || "—")}</td>
                <td class="nowrap"><span class="chip">${DAYS[c.day_of_week]} · ${esc(c.time)}</span></td>
                <td><span class="${Number(c.booked_today) >= Number(c.capacity) ? "warn" : ""}">${c.booked_today} / ${c.capacity}</span></td>
                ${canManage ? `<td class="ta-right"><div class="row-actions"><button class="btn btn-ghost btn-sm" data-book="${c.id}">Book</button><button class="icon-btn" data-edit-class="${c.id}" title="Edit">${ic.edit}</button><button class="icon-btn danger" data-del-class="${c.id}" title="Delete">${ic.trash}</button></div></td>` : ""}
              </tr>`,
            )
            .join("")}</tbody>
        </table></div>`
      : `<div class="empty-mini">No classes yet.</div>`;

    const bookingsList = bookingsData.bookings.length
      ? bookingsData.bookings
          .map(
            (b) => `<div class="exp-row">
              ${avatar(b.member_name)}
              <div class="exp-info"><div class="exp-name">${esc(b.member_name)}</div><div class="exp-sub">${esc(b.class_name)} · ${esc(b.time)}${b.trainer_name ? " · " + esc(b.trainer_name) : ""}</div></div>
              ${canManage ? `<button class="icon-btn danger" data-cancel-booking="${b.id}" title="Cancel booking">${ic.close}</button>` : ""}
            </div>`,
          )
          .join("")
      : `<div class="empty-mini">No bookings for today.</div>`;

    const ptTable = pt.length
      ? `<div class="table-wrap"><table class="table">
          <thead><tr><th>Member</th><th>Trainer</th><th>When</th><th>Fee</th><th>Status</th>${canManage ? `<th class="ta-right">Actions</th>` : ""}</tr></thead>
          <tbody>${pt
            .map(
              (s) => `<tr>
                <td><div class="member-cell">${avatar(s.member_name)}<span class="cell-name">${esc(s.member_name)}</span></div></td>
                <td>${esc(s.trainer_name || "—")}</td>
                <td class="nowrap">${fmtDate(s.date)} · ${esc(s.time)}</td>
                <td class="amount-cell">${fmtMoney(s.fee)}</td>
                <td>${pill(s.status === "done" ? "active" : s.status === "cancelled" ? "inactive" : "frozen", s.status === "requested" ? "Requested" : cap(s.status))}</td>
                ${canManage
                  ? `<td class="ta-right"><div class="row-actions">${s.status === "scheduled" ? `<button class="btn btn-ghost btn-sm" data-pt-done="${s.id}">Done</button><button class="icon-btn" data-pt-cancel="${s.id}" title="Cancel session">${ic.close}</button>` : s.status === "requested" ? `<button class="btn btn-primary btn-sm" data-pt-confirm="${s.id}">Confirm</button><button class="icon-btn" data-pt-cancel="${s.id}" title="Cancel request">${ic.close}</button>` : `<span class="muted">—</span>`}</div></td>`
                  : ""}
              </tr>`,
            )
            .join("")}</tbody>
        </table></div>`
      : `<div class="empty-mini">No personal training sessions yet.</div>`;

    const equipmentTable = equipment.length
      ? `<div class="table-wrap"><table class="table">
          <thead><tr><th>Equipment</th><th>Qty</th><th>Condition</th><th>Purchased</th><th>Notes</th>${canManage ? `<th class="ta-right">Actions</th>` : ""}</tr></thead>
          <tbody>${equipment
            .map(
              (eq) => `<tr>
                <td><div class="cell-name">${esc(eq.name)}</div></td>
                <td>${eq.qty}</td>
                <td>${pill(eq.condition === "good" ? "active" : eq.condition === "needs_service" ? "expiring" : "expired", eq.condition === "good" ? "Good" : eq.condition === "needs_service" ? "Needs service" : "Broken")}</td>
                <td class="nowrap">${eq.purchased_on ? fmtDate(eq.purchased_on) : "—"}</td>
                <td><span class="muted">${esc(eq.notes || "—")}</span></td>
                ${canManage ? `<td class="ta-right"><div class="row-actions"><button class="btn btn-ghost btn-sm" data-report-eq="${eq.id}">Report issue</button><button class="icon-btn" data-edit-eq="${eq.id}" title="Edit equipment" aria-label="Edit equipment">${ic.edit}</button><button class="icon-btn danger" data-del-eq="${eq.id}" title="Delete equipment" aria-label="Delete equipment">${ic.trash}</button></div></td>` : ""}
              </tr>`,
            )
            .join("")}</tbody>
        </table></div>`
      : `<div class="empty-mini">No equipment added yet.</div>`;

    const openTickets = tickets.filter((t) => t.status === "open");
    const ticketsTable = tickets.length
      ? `<div class="table-wrap"><table class="table">
          <thead><tr><th>Equipment</th><th>Issue</th><th>Reported by</th><th>Raised</th><th>Status</th>${canManage ? `<th class="ta-right">Actions</th>` : ""}</tr></thead>
          <tbody>${tickets
            .map(
              (t) => `<tr>
                <td><span class="cell-name">${esc(t.equipment_name)}</span></td>
                <td>${esc(t.issue)}</td>
                <td><span class="muted">${esc(t.reported_by || "—")}</span></td>
                <td class="nowrap">${fmtStamp(t.created_at)}</td>
                <td>${pill(t.status === "open" ? "expiring" : "active", t.status === "open" ? "Open" : "Fixed")}</td>
                ${canManage ? `<td class="ta-right"><div class="row-actions">${t.status === "open" ? `<button class="btn btn-primary btn-sm" data-fix-ticket="${t.id}">Mark fixed</button>` : ""}<button class="icon-btn danger" data-del-ticket="${t.id}" title="Delete ticket">${ic.trash}</button></div></td>` : ""}
              </tr>`,
            )
            .join("")}</tbody>
        </table></div>`
      : `<div class="empty-mini">No maintenance tickets. Use “Report issue” on an equipment row.</div>`;

    $("#page").innerHTML = `
      <section class="card">
        <div class="card-head"><h3 class="card-title">Trainers</h3>${canManage ? `<button class="btn btn-primary btn-sm" id="add-trainer">${ic.plus} Add Trainer</button>` : ""}</div>
        ${trainersTable}
      </section>
      <section class="grid-2">
        <div class="card">
          <div class="card-head"><h3 class="card-title">Classes</h3>${canManage ? `<button class="btn btn-primary btn-sm" id="add-class">${ic.plus} Add Class</button>` : ""}</div>
          ${classesTable}
        </div>
        <div class="card">
          <div class="card-head"><h3 class="card-title">Today's Bookings</h3><span class="chip">${fmtDate(bookingsData.date)}</span></div>
          <div class="exp-list">${bookingsList}</div>
        </div>
      </section>
      <section class="card">
        <div class="card-head"><h3 class="card-title">Personal Training Sessions</h3>${canManage ? `<button class="btn btn-primary btn-sm" id="add-pt">${ic.plus} Schedule PT</button>` : ""}</div>
        ${ptTable}
      </section>
      <section class="card">
        <div class="card-head"><h3 class="card-title">Equipment</h3>${canManage ? `<button class="btn btn-primary btn-sm" id="add-equipment">${ic.plus} Add Equipment</button>` : ""}</div>
        ${equipmentTable}
      </section>
      <section class="card" id="tickets-card">
        <div class="card-head"><h3 class="card-title">Maintenance Tickets</h3><span class="chip">${openTickets.length} open</span></div>
        ${ticketsTable}
      </section>`;

    const memberOptions = members.map((m) => ({ value: m.id, label: `${m.name} — ${m.phone}` }));
    const trainerOptions = trainers.map((t) => ({ value: t.id, label: `${t.name}${t.specialty ? " · " + t.specialty : ""}` }));
    const classOptions = classes.map((c) => ({ value: c.id, label: `${c.name} · ${DAYS[c.day_of_week]} ${c.time}` }));

    const addTrainer = $("#add-trainer");
    if (addTrainer) addTrainer.addEventListener("click", () => openTrainerModal());
    const addClass = $("#add-class");
    if (addClass) addClass.addEventListener("click", () => openClassModal());
    const addPt = $("#add-pt");
    if (addPt) addPt.addEventListener("click", () => openPtModal());
    const addEq = $("#add-equipment");
    if (addEq) addEq.addEventListener("click", () => openEquipmentModal());

    const pageEl = $("#page");
    pageEl.querySelectorAll("section").forEach((section) => {
      section.addEventListener("click", async (e) => {
        const t = e.target;
        const editTr = t.closest("[data-edit-trainer]");
        const delTr = t.closest("[data-del-trainer]");
        const editCl = t.closest("[data-edit-class]");
        const delCl = t.closest("[data-del-class]");
        const book = t.closest("[data-book]");
        const cancelB = t.closest("[data-cancel-booking]");
        const ptDone = t.closest("[data-pt-done]");
        const ptCancel = t.closest("[data-pt-cancel]");
        const editEq = t.closest("[data-edit-eq]");
        const delEq = t.closest("[data-del-eq]");
        const reportEq = t.closest("[data-report-eq]");
        const fixTicket = t.closest("[data-fix-ticket]");
        const delTicket = t.closest("[data-del-ticket]");
        const ptConfirm = t.closest("[data-pt-confirm]");
        try {
          if (editTr) {
            const row = trainers.find((x) => x.id === Number(editTr.dataset.editTrainer));
            if (row) openTrainerModal(row);
          } else if (delTr) {
            const row = trainers.find((x) => x.id === Number(delTr.dataset.delTrainer));
            if (row) confirmModal({ title: "Delete Trainer", message: `Remove trainer <strong>${esc(row.name)}</strong>? Classes and PT sessions linked to them will show no trainer.`, confirmLabel: "Delete Trainer", onConfirm: async () => { await api(`/trainers/${row.id}`, { method: "DELETE" }); closeModal(); toast("Trainer deleted."); await render(); } });
          } else if (editCl) {
            const row = classes.find((x) => x.id === Number(editCl.dataset.editClass));
            if (row) openClassModal(row);
          } else if (delCl) {
            const row = classes.find((x) => x.id === Number(delCl.dataset.delClass));
            if (row) confirmModal({ title: "Delete Class", message: `Delete class <strong>${esc(row.name)}</strong>? Its bookings are removed too.`, confirmLabel: "Delete Class", onConfirm: async () => { await api(`/classes/${row.id}`, { method: "DELETE" }); closeModal(); toast("Class deleted."); await render(); } });
          } else if (book) {
            const row = classes.find((x) => x.id === Number(book.dataset.book));
            if (row) openBookModal(row, memberOptions);
          } else if (cancelB) {
            await api(`/bookings/${cancelB.dataset.cancelBooking}`, { method: "DELETE" });
            toast("Booking cancelled.");
            await render();
          } else if (editEq) {
            const row = equipment.find((x) => x.id === Number(editEq.dataset.editEq));
            if (row) openEquipmentModal(row);
          } else if (delEq) {
            const row = equipment.find((x) => x.id === Number(delEq.dataset.delEq));
            if (row) confirmModal({ title: "Delete Equipment", message: `Delete <strong>${esc(row.name)}</strong>?`, confirmLabel: "Delete Equipment", onConfirm: async () => { await api(`/equipment/${row.id}`, { method: "DELETE" }); closeModal(); toast("Equipment deleted."); await render(); } });
          } else if (ptDone) {
            await api(`/pt/${ptDone.dataset.ptDone}`, { method: "PUT", body: { status: "done" } });
            toast("Session marked done.");
            await render();
          } else if (ptCancel) {
            await api(`/pt/${ptCancel.dataset.ptCancel}`, { method: "PUT", body: { status: "cancelled" } });
            toast("Session cancelled.");
            await render();
          } else if (ptConfirm) {
            const row = pt.find((x) => x.id === Number(ptConfirm.dataset.ptConfirm));
            if (row) openPtConfirmModal(row);
          } else if (reportEq) {
            const eq = equipment.find((x) => x.id === Number(reportEq.dataset.reportEq));
            if (eq) openTicketModal(eq);
          } else if (fixTicket) {
            await api(`/equipment-tickets/${fixTicket.dataset.fixTicket}`, { method: "PUT", body: { status: "fixed" } });
            toast("Ticket marked fixed.");
            await render();
          } else if (delTicket) {
            await api(`/equipment-tickets/${delTicket.dataset.delTicket}`, { method: "DELETE" });
            toast("Ticket deleted.");
            await render();
          }
        } catch (err) {
          toast(err.message, "err");
        }
      });
    });

    function openTicketModal(eq) {
      const modal = openModal({
        title: "Report Equipment Issue",
        subtitle: eq.name,
        body: `<form id="ticket-form" class="form">
          <label class="field"><span>What is the problem? *</span><textarea class="input" name="issue" rows="3" required placeholder="e.g. Belt slips at high speed"></textarea></label>
          <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">Raise Ticket</button></div>
        </form>`,
      });
      const form = $("#ticket-form", modal);
      $("[data-cancel]", form).addEventListener("click", closeModal);
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        try {
          await api("/equipment-tickets", {
            method: "POST",
            body: { equipment_id: eq.id, issue: String(fd.get("issue") || "").trim() },
          });
          closeModal();
          toast("Maintenance ticket raised.");
          await render();
        } catch (err) {
          toast(err.message, "err");
        }
      });
    }

    function openPtConfirmModal(row) {
      const modal = openModal({
        title: "Confirm PT Session",
        subtitle: `${row.member_name} · ${fmtDate(row.date)} ${row.time}`,
        body: `<form id="pt-confirm-form" class="form">
          <label class="field"><span>Session fee (₹) *</span><input class="input" type="number" name="fee" min="0" step="1" required value="${Number(row.fee) || 500}" /></label>
          <p class="cell-sub">The member asked for this session. Set the fee and confirm the time.</p>
          <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">Confirm Session</button></div>
        </form>`,
      });
      const form = $("#pt-confirm-form", modal);
      $("[data-cancel]", form).addEventListener("click", closeModal);
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        try {
          await api(`/pt/${row.id}`, { method: "PUT", body: { status: "scheduled", fee: Number(fd.get("fee")) } });
          closeModal();
          toast("PT session confirmed.");
          await render();
        } catch (err) {
          toast(err.message, "err");
        }
      });
    }

    function openTrainerModal(trainer = null) {
      const isEdit = !!trainer;
      const modal = openModal({
        title: isEdit ? "Edit Trainer" : "Add Trainer",
        subtitle: "Coaching staff",
        body: `<form id="trainer-form" class="form">
          <label class="field"><span>Full name *</span><input class="input" name="name" required value="${esc(trainer?.name || "")}" placeholder="e.g. Rahul Deshmukh" /></label>
          <div class="form-row">
            <label class="field"><span>Phone</span><input class="input" name="phone" value="${esc(trainer?.phone || "")}" /></label>
            <label class="field"><span>Specialty</span><input class="input" name="specialty" value="${esc(trainer?.specialty || "")}" placeholder="e.g. Strength & Conditioning" /></label>
          </div>
          <label class="check"><input type="checkbox" name="active" ${!trainer || trainer.active ? "checked" : ""} /><span>Active trainer</span></label>
          <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">${isEdit ? "Save Changes" : "Add Trainer"}</button></div>
        </form>`,
      });
      const form = $("#trainer-form", modal);
      $("[data-cancel]", form).addEventListener("click", closeModal);
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const payload = {
          name: String(fd.get("name") || "").trim(),
          phone: String(fd.get("phone") || "").trim(),
          specialty: String(fd.get("specialty") || "").trim(),
          active: fd.get("active") === "on",
        };
        try {
          if (isEdit) await api(`/trainers/${trainer.id}`, { method: "PUT", body: payload });
          else await api("/trainers", { method: "POST", body: payload });
          closeModal();
          toast(isEdit ? "Trainer updated." : "Trainer added.");
          await render();
        } catch (err) {
          toast(err.message, "err");
        }
      });
    }

    function openClassModal(cls = null) {
      const isEdit = !!cls;
      const modal = openModal({
        title: isEdit ? "Edit Class" : "Add Class",
        subtitle: "Weekly class schedule",
        body: `<form id="class-form" class="form">
          <label class="field"><span>Class name *</span><input class="input" name="name" required value="${esc(cls?.name || "")}" placeholder="e.g. Morning HIIT" /></label>
          <div class="form-row">
            <label class="field"><span>Trainer</span><select class="input select" name="trainer_id">${options(trainerOptions, cls?.trainer_id, "No trainer")}</select></label>
            <label class="field"><span>Day *</span><select class="input select" name="day_of_week">${options(DAYS.map((d, i) => ({ value: i, label: d })), cls?.day_of_week ?? 1)}</select></label>
          </div>
          <div class="form-row">
            <label class="field"><span>Time *</span><input class="input" type="time" name="time" required value="${esc(cls?.time || "07:00")}" /></label>
            <label class="field"><span>Capacity *</span><input class="input" type="number" name="capacity" min="1" step="1" required value="${cls?.capacity ?? 15}" /></label>
          </div>
          <label class="check"><input type="checkbox" name="active" ${!cls || cls.active ? "checked" : ""} /><span>Active class</span></label>
          <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">${isEdit ? "Save Changes" : "Add Class"}</button></div>
        </form>`,
      });
      const form = $("#class-form", modal);
      $("[data-cancel]", form).addEventListener("click", closeModal);
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const payload = {
          name: String(fd.get("name") || "").trim(),
          trainer_id: fd.get("trainer_id") ? Number(fd.get("trainer_id")) : null,
          day_of_week: Number(fd.get("day_of_week")),
          time: String(fd.get("time") || "07:00"),
          capacity: Number(fd.get("capacity")),
          active: fd.get("active") === "on",
        };
        try {
          if (isEdit) await api(`/classes/${cls.id}`, { method: "PUT", body: payload });
          else await api("/classes", { method: "POST", body: payload });
          closeModal();
          toast(isEdit ? "Class updated." : "Class added.");
          await render();
        } catch (err) {
          toast(err.message, "err");
        }
      });
    }

    function openBookModal(cls, memberOpts) {
      const modal = openModal({
        title: "Book Member",
        subtitle: `${cls.name} · ${DAYS[cls.day_of_week]} ${cls.time}`,
        body: `<form id="book-form" class="form">
          <label class="field"><span>Member *</span><select class="input select" name="member_id" required>${options(memberOpts, "", "Select member...")}</select></label>
          <label class="field"><span>Class date *</span><input class="input" type="date" name="date" required value="${todayISO()}" /></label>
          <p class="cell-sub">Capacity: ${cls.capacity}. Today booked: ${cls.booked_today}.</p>
          <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">Book Slot</button></div>
        </form>`,
      });
      const form = $("#book-form", modal);
      $("[data-cancel]", form).addEventListener("click", closeModal);
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        try {
          await api(`/classes/${cls.id}/book`, {
            method: "POST",
            body: { member_id: Number(fd.get("member_id")), date: String(fd.get("date") || "") },
          });
          closeModal();
          toast("Booking saved.");
          await render();
        } catch (err) {
          toast(err.message, "err");
        }
      });
    }

    function openPtModal() {
      const modal = openModal({
        title: "Schedule PT Session",
        subtitle: "Personal training",
        body: `<form id="pt-form" class="form">
          <div class="form-row">
            <label class="field"><span>Member *</span><select class="input select" name="member_id" required>${options(memberOptions, "", "Select member...")}</select></label>
            <label class="field"><span>Trainer *</span><select class="input select" name="trainer_id" required>${options(trainerOptions, "", "Select trainer...")}</select></label>
          </div>
          <div class="form-row">
            <label class="field"><span>Date *</span><input class="input" type="date" name="date" required value="${todayISO()}" /></label>
            <label class="field"><span>Time *</span><input class="input" type="time" name="time" required value="07:00" /></label>
          </div>
          <div class="form-row">
            <label class="field"><span>Fee (₹) *</span><input class="input" type="number" name="fee" min="0" step="1" required value="500" /></label>
            <label class="field"><span>Notes</span><input class="input" name="notes" placeholder="Optional" /></label>
          </div>
          <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">Schedule Session</button></div>
        </form>`,
      });
      const form = $("#pt-form", modal);
      $("[data-cancel]", form).addEventListener("click", closeModal);
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        try {
          await api("/pt", {
            method: "POST",
            body: {
              member_id: Number(fd.get("member_id")),
              trainer_id: Number(fd.get("trainer_id")),
              date: String(fd.get("date") || ""),
              time: String(fd.get("time") || "07:00"),
              fee: Number(fd.get("fee")),
              notes: String(fd.get("notes") || "").trim(),
            },
          });
          closeModal();
          toast("PT session scheduled.");
          await render();
        } catch (err) {
          toast(err.message, "err");
        }
      });
    }

    function openEquipmentModal(eq = null) {
      const isEdit = !!eq;
      const conds = [
        { value: "good", label: "Good" },
        { value: "needs_service", label: "Needs service" },
        { value: "broken", label: "Broken" },
      ];
      const modal = openModal({
        title: isEdit ? "Edit Equipment" : "Add Equipment",
        subtitle: "Gym equipment register",
        body: `<form id="equipment-form" class="form">
          <label class="field"><span>Equipment name *</span><input class="input" name="name" required value="${esc(eq?.name || "")}" placeholder="e.g. Treadmill" /></label>
          <div class="form-row">
            <label class="field"><span>Quantity *</span><input class="input" type="number" name="qty" min="1" step="1" required value="${eq?.qty ?? 1}" /></label>
            <label class="field"><span>Condition *</span><select class="input select" name="condition">${options(conds, eq?.condition || "good")}</select></label>
          </div>
          <div class="form-row">
            <label class="field"><span>Purchased on</span><input class="input" type="date" name="purchased_on" value="${esc(eq?.purchased_on || "")}" /></label>
            <label class="field"><span>Notes</span><input class="input" name="notes" value="${esc(eq?.notes || "")}" placeholder="Optional" /></label>
          </div>
          <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">${isEdit ? "Save Changes" : "Add Equipment"}</button></div>
        </form>`,
      });
      const form = $("#equipment-form", modal);
      $("[data-cancel]", form).addEventListener("click", closeModal);
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const payload = {
          name: String(fd.get("name") || "").trim(),
          qty: Number(fd.get("qty")),
          condition: String(fd.get("condition") || "good"),
          purchased_on: String(fd.get("purchased_on") || ""),
          notes: String(fd.get("notes") || "").trim(),
        };
        try {
          if (isEdit) await api(`/equipment/${eq.id}`, { method: "PUT", body: payload });
          else await api("/equipment", { method: "POST", body: payload });
          closeModal();
          toast(isEdit ? "Equipment updated." : "Equipment added.");
          await render();
        } catch (err) {
          toast(err.message, "err");
        }
      });
    }
  }

  /* ============================== COACHING ============================ */
  function planList(items, type) {
    if (!items.length) return `<div class="empty-mini">No ${type === "workouts" ? "workout" : "diet"} plans yet.</div>`;
    return `<div class="plan-list">${items
      .map(
        (p) => `<div class="plan-item">
          <div class="plan-item-main">
            <div class="plan-item-title">${esc(p.title)}</div>
            <div class="plan-item-sub">${isMember() ? "" : esc(p.member_name) + " · "}${esc(goalLabel(p.goal))} · ${fmtDate((p.created_at || "").slice(0, 10))}</div>
          </div>
          <div class="row-actions">
            <button class="icon-btn" data-view="${p.id}" data-type="${type}" title="View plan" aria-label="View plan">${ic.eye}</button>
            ${state.caps.manage_coaching ? `<button class="icon-btn danger" data-del-plan="${p.id}" data-type="${type}" title="Delete plan" aria-label="Delete plan">${ic.trash}</button>` : ""}
          </div>
        </div>`,
      )
      .join("")}</div>`;
  }

  async function renderCoaching() {
    const canManage = !!state.caps.manage_coaching && !isMember();
    setTopbar(
      isMember() ? "My Plans" : "Coaching",
      longDate(),
      canManage
        ? `<button class="btn btn-ghost" id="gen-workout">${ic.dumbbell} Generate Workout</button><button class="btn btn-primary" id="gen-diet">${ic.clipboard} Generate Diet</button>`
        : "",
    );
    const canLog = isMember() || !!state.caps.manage_coaching || !!state.caps.manage_members;
    const [workouts, diets, logs, members] = await Promise.all([
      api("/workouts"),
      api("/diets"),
      api("/workout-logs"),
      isMember() ? Promise.resolve([]) : api("/members").catch(() => []),
    ]);
    state.wk = workouts;
    state.dt = diets;
    state.logs = logs;

    const best = {};
    for (const l of logs) {
      const rm = Number(l.weight) * (1 + Number(l.reps) / 30);
      if (!best[l.exercise] || rm > best[l.exercise].rm) best[l.exercise] = { rm, weight: l.weight, reps: l.reps, name: l.member_name };
    }
    const bestRows = Object.entries(best)
      .sort((a, b) => b[1].rm - a[1].rm)
      .slice(0, 6)
      .map(
        ([ex, b]) => `<div class="exp-row"><div class="exp-info"><div class="exp-name">${esc(ex)}</div><div class="exp-sub">${esc(b.name || "")} · ${esc(b.weight)} kg × ${b.reps} reps</div></div><span class="pill pill-active">1RM ≈ ${b.rm.toFixed(1)} kg</span></div>`,
      )
      .join("");
    const logRows = logs.length
      ? `<div class="table-wrap"><table class="table">
          <thead><tr><th>Date</th>${isMember() ? "" : "<th>Member</th>"}<th>Exercise</th><th>Sets × Reps</th><th class="ta-right">Weight</th><th>Notes</th><th></th></tr></thead>
          <tbody>${logs
            .slice(0, 15)
            .map(
              (l) => `<tr>
                <td class="nowrap">${fmtDate(l.date)}</td>
                ${isMember() ? "" : `<td><span class="cell-name">${esc(l.member_name)}</span></td>`}
                <td><span class="cell-name">${esc(l.exercise)}</span></td>
                <td>${l.sets} × ${l.reps}</td>
                <td class="ta-right amount-cell">${esc(l.weight)} kg</td>
                <td><span class="muted">${esc(l.notes || "—")}</span></td>
                <td class="ta-right"><button class="icon-btn danger" data-del-log="${l.id}" title="Delete log" aria-label="Delete log">${ic.trash}</button></td>
              </tr>`,
            )
            .join("")}</tbody>
        </table></div>`
      : `<div class="empty-mini">No workout logs yet. Log a lift to track strength.</div>`;

    $("#page").innerHTML = `
      <section class="grid-2">
        <div class="card">
          <div class="card-head"><h3 class="card-title">Workout Plans</h3><span class="chip">${workouts.length} plan${workouts.length === 1 ? "" : "s"}</span></div>
          ${planList(workouts, "workouts")}
        </div>
        <div class="card">
          <div class="card-head"><h3 class="card-title">Diet Plans</h3><span class="chip">${diets.length} plan${diets.length === 1 ? "" : "s"}</span></div>
          ${planList(diets, "diets")}
        </div>
      </section>
      <section class="card" id="strength-card">
        <div class="card-head">
          <h3 class="card-title">Strength Tracker</h3>
          <div class="row-actions"><span class="chip">Estimated 1RM</span>${canLog ? `<button class="btn btn-primary btn-sm" id="add-log">${ic.plus} Log Workout</button>` : ""}</div>
        </div>
        ${bestRows ? `<div class="exp-list" style="margin-bottom:14px">${bestRows}</div>` : ""}
        <div id="logs-table">${logRows}</div>
      </section>`;

    const genW = $("#gen-workout");
    if (genW) genW.addEventListener("click", () => openGenerateModal("workouts"));
    const genD = $("#gen-diet");
    if (genD) genD.addEventListener("click", () => openGenerateModal("diets"));
    const addLog = $("#add-log");
    if (addLog) addLog.addEventListener("click", () => openWorkoutLogModal(members));
    $("#strength-card").addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-del-log]");
      if (!btn) return;
      try {
        await api(`/workout-logs/${btn.dataset.delLog}`, { method: "DELETE" });
        toast("Workout log deleted.");
        await render();
      } catch (err) {
        toast(err.message, "err");
      }
    });

    $$("section", $("#page")).forEach((section) =>
      section.addEventListener("click", async (e) => {
        const view = e.target.closest("[data-view]");
        const del = e.target.closest("[data-del-plan]");
        try {
          if (view) {
            const type = view.dataset.type;
            const list = type === "workouts" ? state.wk : state.dt;
            const p = list.find((x) => x.id === Number(view.dataset.view));
            if (p) openPlanView(p, type);
          } else if (del) {
            const type = del.dataset.type;
            const list = type === "workouts" ? state.wk : state.dt;
            const p = list.find((x) => x.id === Number(del.dataset.delPlan));
            if (p) {
              confirmModal({
                title: `Delete ${type === "workouts" ? "Workout" : "Diet"} Plan`,
                message: `Delete <strong>${esc(p.title)}</strong> for ${esc(p.member_name)}?`,
                confirmLabel: "Delete Plan",
                onConfirm: async () => {
                  await api(`/${type}/${p.id}`, { method: "DELETE" });
                  closeModal();
                  toast("Plan deleted.");
                  await render();
                },
              });
            }
          }
        } catch (err) {
          toast(err.message, "err");
        }
      }),
    );
  }

  function openWorkoutLogModal(members) {
    const modal = openModal({
      title: "Log Workout",
      subtitle: "Track sets, reps and weight",
      body: `<form id="log-form" class="form">
        ${
          isMember()
            ? ""
            : `<label class="field"><span>Member *</span><select class="input select" name="member_id" required>${options((members || []).map((m) => ({ value: m.id, label: `${m.name} — ${m.phone}` })), "", "Select member...")}</select></label>`
        }
        <div class="form-row">
          <label class="field"><span>Exercise *</span><input class="input" name="exercise" required placeholder="e.g. Bench Press" /></label>
          <label class="field"><span>Date *</span><input class="input" type="date" name="date" required value="${todayISO()}" /></label>
        </div>
        <div class="form-row cols-4">
          <label class="field"><span>Sets *</span><input class="input" type="number" name="sets" min="1" max="50" required value="3" /></label>
          <label class="field"><span>Reps *</span><input class="input" type="number" name="reps" min="1" max="500" required value="10" /></label>
          <label class="field"><span>Weight (kg) *</span><input class="input" type="number" name="weight" min="0" step="0.5" required value="20" /></label>
          <label class="field"><span>Notes</span><input class="input" name="notes" placeholder="Optional" /></label>
        </div>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">Save Log</button></div>
      </form>`,
    });
    const form = $("#log-form", modal);
    $("[data-cancel]", form).addEventListener("click", closeModal);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      try {
        await api("/workout-logs", {
          method: "POST",
          body: {
            member_id: fd.get("member_id") ? Number(fd.get("member_id")) : undefined,
            exercise: String(fd.get("exercise") || "").trim(),
            date: String(fd.get("date") || ""),
            sets: Number(fd.get("sets")),
            reps: Number(fd.get("reps")),
            weight: Number(fd.get("weight")),
            notes: String(fd.get("notes") || "").trim(),
          },
        });
        closeModal();
        toast("Workout logged.");
        await render();
      } catch (err) {
        toast(err.message, "err");
      }
    });
  }

  function openPlanView(p, type) {
    openModal({
      title: p.title,
      subtitle: `${type === "workouts" ? "Workout" : "Diet"} · ${p.member_name} · ${goalLabel(p.goal)}`,
      body: `<pre class="plan-content">${esc(p.content)}</pre>
        <div class="modal-actions"><button type="button" class="btn btn-primary" data-close3>Close</button></div>`,
    });
    const modal = $("#modal-root");
    const btn = $("[data-close3]", modal);
    if (btn) btn.addEventListener("click", closeModal);
  }

  async function openGenerateModal(type) {
    let members;
    try {
      members = await api("/members");
    } catch (e) {
      return toast(e.message, "err");
    }
    if (!members.length) return toast("Add a member first.", "err");
    const isWorkout = type === "workouts";
    const modal = openModal({
      title: isWorkout ? "Generate Workout Plan" : "Generate Diet Plan",
      subtitle: "Creates a plan from the member's goal",
      body: `<form id="gen-form" class="form">
        <label class="field"><span>Member *</span><select class="input select" name="member_id" required>${options(members.map((m) => ({ value: m.id, label: `${m.name} — ${m.phone}` })), "", "Select member...")}</select></label>
        <div class="form-row">
          <label class="field"><span>Goal *</span><select class="input select" name="goal">${options(GOALS, "general_fitness")}</select></label>
          <label class="field"><span>Coach notes</span><input class="input" name="notes" placeholder="Optional — e.g. knee pain, vegetarian" /></label>
        </div>
        <p class="cell-sub">The plan is saved to the member's profile. You can delete and regenerate it any time.</p>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">${isWorkout ? "Generate Workout" : "Generate Diet"}</button></div>
      </form>`,
    });
    const form = $("#gen-form", modal);
    $("[data-cancel]", form).addEventListener("click", closeModal);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      try {
        const plan = await api(`/${type}/generate`, {
          method: "POST",
          body: {
            member_id: Number(fd.get("member_id")),
            goal: String(fd.get("goal") || "general_fitness"),
            notes: String(fd.get("notes") || "").trim(),
          },
        });
        closeModal();
        toast("Plan created.");
        await render();
        openPlanView(plan, type);
      } catch (err) {
        toast(err.message, "err");
      }
    });
  }

  /* ============================= CHALLENGES =========================== */
  async function renderChallenges() {
    const canManage = !!state.caps.manage_training && !isMember();
    setTopbar("Challenges", longDate(), canManage ? `<button class="btn btn-primary" id="add-challenge">${ic.plus} New Challenge</button>` : "");
    const [list, members] = await Promise.all([api("/challenges"), canManage ? api("/members").catch(() => []) : Promise.resolve([])]);
    state.challenges = list;
    state.challengeMembers = members;
    const cards = list.length
      ? list
          .map((c) => {
            const max = Math.max(1, ...c.entries.map((e) => Number(e.value) || 0), Number(c.target) || 0);
            const rows = c.entries.length
              ? c.entries
                  .map((e, i) => {
                    const pct = Math.min(100, Math.round((Number(e.value) / max) * 100));
                    return `<div class="split-row">
                        <div class="split-top"><span><span class="rank">#${i + 1}</span> ${esc(e.member_name)}</span><strong>${esc(e.value)} ${esc(c.metric.toLowerCase())}</strong></div>
                        <div class="split-track"><div class="split-bar" style="width:${pct}%"></div></div>
                      </div>`;
                  })
                  .join("")
              : `<div class="empty-mini">No one has joined this challenge yet.</div>`;
            return `<section class="card challenge-card" data-challenge="${c.id}">
              <div class="card-head">
                <div>
                  <h3 class="card-title">${ic.trophy} ${esc(c.title)}</h3>
                  <div class="cell-sub">${fmtDate(c.start_date)} → ${fmtDate(c.end_date)} · Target: ${esc(c.target)} ${esc(c.metric.toLowerCase())}${c.reward ? ` · Reward: ${esc(c.reward)}` : ""}</div>
                </div>
                <div class="row-actions">
                  ${c.active ? (c.days_left >= 0 ? pill("active", `${c.days_left} day${c.days_left === 1 ? "" : "s"} left`) : pill("inactive", "Ended")) : pill("inactive", "Hidden")}
                  ${isMember() ? `<button class="btn btn-primary btn-sm" data-log-challenge="${c.id}">${ic.plus} Log Progress</button>` : ""}
                  ${canManage ? `<button class="btn btn-ghost btn-sm" data-entry-challenge="${c.id}">Update Member</button><button class="icon-btn" data-edit-challenge="${c.id}" title="Edit challenge">${ic.edit}</button><button class="icon-btn danger" data-del-challenge="${c.id}" title="Delete challenge">${ic.trash}</button>` : ""}
                </div>
              </div>
              <div class="split-list">${rows}</div>
            </section>`;
          })
          .join("")
      : `<section class="card"><div class="empty-state">${ic.trophy}<h3>No challenges yet</h3><p>${canManage ? "Create a challenge to boost member motivation and visits." : "Ask the gym team about the next challenge."}</p></div></section>`;
    $("#page").innerHTML = `<div id="challenge-list">${cards}</div>`;

    const addBtn = $("#add-challenge");
    if (addBtn) addBtn.addEventListener("click", () => openChallengeModal());
    $("#challenge-list").addEventListener("click", async (e) => {
      const log = e.target.closest("[data-log-challenge]");
      const entry = e.target.closest("[data-entry-challenge]");
      const edit = e.target.closest("[data-edit-challenge]");
      const del = e.target.closest("[data-del-challenge]");
      const find = (id) => list.find((c) => c.id === Number(id));
      try {
        if (log) {
          const c = find(log.dataset.logChallenge);
          if (c) openChallengeEntryModal(c, null, c.mine);
        } else if (entry) {
          const c = find(entry.dataset.entryChallenge);
          if (c) openChallengeEntryModal(c, members, null);
        } else if (edit) {
          const c = find(edit.dataset.editChallenge);
          if (c) openChallengeModal(c);
        } else if (del) {
          const c = find(del.dataset.delChallenge);
          if (!c) return;
          confirmModal({
            title: "Delete Challenge",
            message: `Delete challenge <strong>${esc(c.title)}</strong> and its progress?`,
            confirmLabel: "Delete Challenge",
            onConfirm: async () => {
              await api(`/challenges/${c.id}`, { method: "DELETE" });
              closeModal();
              toast("Challenge deleted.");
              await render();
            },
          });
        }
      } catch (err) {
        toast(err.message, "err");
      }
    });
  }

  function openChallengeModal(ch = null) {
    const isEdit = !!ch;
    const modal = openModal({
      title: isEdit ? "Edit Challenge" : "New Challenge",
      subtitle: "Motivate members with a goal and a reward",
      body: `<form id="challenge-form" class="form">
        <label class="field"><span>Title *</span><input class="input" name="title" required value="${esc(ch?.title || "")}" placeholder="e.g. 30-Day Consistency Challenge" /></label>
        <div class="form-row">
          <label class="field"><span>Metric</span><select class="input select" name="metric">${["Check-ins", "Kg lost", "Workouts", "Steps", "Custom"].map((m) => `<option ${ch?.metric === m ? "selected" : ""}>${m}</option>`).join("")}</select></label>
          <label class="field"><span>Target</span><input class="input" type="number" name="target" min="0" value="${ch?.target ?? 20}" /></label>
        </div>
        <div class="form-row">
          <label class="field"><span>Start date *</span><input class="input" type="date" name="start_date" required value="${ch?.start_date || todayISO()}" /></label>
          <label class="field"><span>End date *</span><input class="input" type="date" name="end_date" required value="${ch?.end_date || addMonths(todayISO(), 1)}" /></label>
        </div>
        <label class="field"><span>Reward</span><input class="input" name="reward" value="${esc(ch?.reward || "")}" placeholder="e.g. 1 month free membership" /></label>
        <label class="check"><input type="checkbox" name="active" ${!ch || ch.active ? "checked" : ""} /><span>Show to members</span></label>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">${isEdit ? "Save Changes" : "Create Challenge"}</button></div>
      </form>`,
    });
    const form = $("#challenge-form", modal);
    $("[data-cancel]", form).addEventListener("click", closeModal);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const payload = {
        title: String(fd.get("title") || "").trim(),
        metric: String(fd.get("metric") || "Check-ins"),
        target: Number(fd.get("target") || 0),
        start_date: String(fd.get("start_date") || ""),
        end_date: String(fd.get("end_date") || ""),
        reward: String(fd.get("reward") || "").trim(),
        active: fd.get("active") === "on",
      };
      try {
        if (isEdit) await api(`/challenges/${ch.id}`, { method: "PUT", body: payload });
        else await api("/challenges", { method: "POST", body: payload });
        closeModal();
        toast(isEdit ? "Challenge updated." : "Challenge created.");
        await render();
      } catch (err) {
        toast(err.message, "err");
      }
    });
  }

  function openChallengeEntryModal(challenge, members, mine) {
    const current = mine ? Number(mine.value) : 0;
    const modal = openModal({
      title: isMember() ? "Log Progress" : "Update Member Progress",
      subtitle: `${challenge.title} · target ${challenge.target} ${challenge.metric.toLowerCase()}`,
      body: `<form id="entry-form" class="form">
        ${isMember() || !members ? "" : `<label class="field"><span>Member *</span><select class="input select" name="member_id" required>${options(members.map((m) => ({ value: m.id, label: `${m.name} — ${m.phone}` })), "", "Select member...")}</select></label>`}
        <label class="field"><span>Progress (${esc(challenge.metric)}) *</span><input class="input" type="number" name="value" min="0" step="1" required value="${current}" /></label>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">Save Progress</button></div>
      </form>`,
    });
    const form = $("#entry-form", modal);
    $("[data-cancel]", form).addEventListener("click", closeModal);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      try {
        await api(`/challenges/${challenge.id}/entries`, {
          method: "POST",
          body: {
            member_id: fd.get("member_id") ? Number(fd.get("member_id")) : undefined,
            value: Number(fd.get("value")),
          },
        });
        closeModal();
        toast("Progress saved.");
        await render();
      } catch (err) {
        toast(err.message, "err");
      }
    });
  }

  /* ================================ STORE ============================= */
  async function renderMemberStore() {
    setTopbar("Store", longDate(), "");
    const [products, orders] = await Promise.all([api("/products"), api("/orders")]);
    const catalog = products.length
      ? products
          .map(
            (p) => `<tr>
              <td><div class="cell-name">${esc(p.name)}</div><div class="cell-sub">${esc(p.category || "")}</div></td>
              <td class="amount-cell">${fmtMoney(p.price)}</td>
              <td>${Number(p.stock) > 0 ? `${p.stock} in stock` : `<span class="neg">Out of stock</span>`}</td>
              <td class="ta-right"><button class="btn btn-primary btn-sm" data-order-product="${p.id}" ${Number(p.stock) <= 0 ? "disabled" : ""}>Request Order</button></td>
            </tr>`,
          )
          .join("")
      : `<tr><td colspan="4"><div class="empty-mini">No products on sale yet.</div></td></tr>`;
    const myOrders = orders.length
      ? `<div class="table-wrap"><table class="table">
          <thead><tr><th>Date</th><th>Product</th><th>Qty</th><th class="ta-right">Total</th><th>Status</th><th></th></tr></thead>
          <tbody>${orders
            .map(
              (o) => `<tr>
                <td class="nowrap">${fmtDate(String(o.created_at || "").slice(0, 10))}</td>
                <td><span class="cell-name">${esc(o.product_name)}</span></td>
                <td>${o.qty}</td>
                <td class="ta-right amount-cell">${fmtMoney(o.total)}</td>
                <td>${pill(o.status === "fulfilled" ? "active" : o.status === "cancelled" ? "inactive" : "expiring", cap(o.status))}</td>
                <td class="ta-right">${o.status === "pending" ? `<button class="btn btn-ghost btn-sm" data-cancel-order="${o.id}">Cancel</button>` : ""}</td>
              </tr>`,
            )
            .join("")}</tbody>
        </table></div>`
      : `<div class="empty-mini">No orders yet. Request a product and pay at the counter.</div>`;
    $("#page").innerHTML = `<div id="member-store">
      <section class="card">
        <div class="card-head"><h3 class="card-title">Nutrition &amp; Supplement Store</h3><span class="chip">${products.length} item${products.length === 1 ? "" : "s"}</span></div>
        <div class="table-wrap"><table class="table">
          <thead><tr><th>Product</th><th>Price</th><th>Stock</th><th class="ta-right"></th></tr></thead>
          <tbody>${catalog}</tbody>
        </table></div>
      </section>
      <section class="card">
        <div class="card-head"><h3 class="card-title">My Orders</h3><span class="chip">Order requests</span></div>
        ${myOrders}
      </section></div>`;
    $("#member-store").addEventListener("click", async (e) => {
      const req = e.target.closest("[data-order-product]");
      const cancel = e.target.closest("[data-cancel-order]");
      try {
        if (req) {
          const p = products.find((x) => x.id === Number(req.dataset.orderProduct));
          if (!p) return;
          openOrderModal(p);
        } else if (cancel) {
          await api(`/orders/${cancel.dataset.cancelOrder}/cancel`, { method: "POST" });
          toast("Order cancelled.");
          await render();
        }
      } catch (err) {
        toast(err.message, "err");
      }
    });
  }

  function openOrderModal(product) {
    const modal = openModal({
      title: "Request Order",
      subtitle: product.name,
      body: `<form id="order-form" class="form">
        <div class="form-row">
          <label class="field"><span>Quantity *</span><input class="input" type="number" name="qty" min="1" max="${Number(product.stock)}" step="1" required value="1" /></label>
          <label class="field"><span>Price</span><input class="input" value="${fmtMoney(product.price)}" disabled /></label>
        </div>
        <label class="field"><span>Note</span><input class="input" name="note" placeholder="Optional — e.g. collect in the evening" /></label>
        <p class="cell-sub">Pay at the counter when you collect. The gym will confirm your order.</p>
        <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">Send Order Request</button></div>
      </form>`,
    });
    const form = $("#order-form", modal);
    $("[data-cancel]", form).addEventListener("click", closeModal);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      try {
        await api("/orders", {
          method: "POST",
          body: { product_id: product.id, qty: Number(fd.get("qty")), note: String(fd.get("note") || "").trim() },
        });
        closeModal();
        toast("Order request sent.");
        await render();
      } catch (err) {
        toast(err.message, "err");
      }
    });
  }

  async function renderStore() {
    if (isMember()) return renderMemberStore();
    setTopbar(
      "Store",
      longDate(),
      state.caps.manage_store ? `<button class="btn btn-ghost" id="add-product">${ic.plus} Add Product</button><button class="btn btn-primary" id="record-sale">${ic.plus} Record Sale</button>` : "",
    );
    const [products, sales, orders] = await Promise.all([api("/products"), api("/sales"), api("/orders")]);

    const prodTable = products.length
      ? `<div class="table-wrap"><table class="table">
          <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th>${state.caps.manage_store ? `<th class="ta-right">Actions</th>` : ""}</tr></thead>
          <tbody>${products
            .map(
              (p) => `<tr>
                <td><div class="cell-name">${esc(p.name)}</div></td>
                <td>${esc(p.category || "—")}</td>
                <td class="amount-cell">${fmtMoney(p.price)}</td>
                <td><span class="${Number(p.stock) <= 5 ? "warn" : ""}">${p.stock}</span></td>
                <td>${p.active ? pill("active", "On sale") : pill("inactive", "Hidden")}</td>
                ${state.caps.manage_store ? `<td class="ta-right"><div class="row-actions"><button class="icon-btn" data-edit-product="${p.id}" title="Edit">${ic.edit}</button><button class="icon-btn danger" data-del-product="${p.id}" title="Delete">${ic.trash}</button></div></td>` : ""}
              </tr>`,
            )
            .join("")}</tbody>
        </table></div>`
      : `<div class="empty-mini">No products yet.</div>`;

    const salesTable = sales.length
      ? `<div class="table-wrap"><table class="table">
          <thead><tr><th>Date</th><th>Product</th><th>Buyer</th><th>Qty</th><th>Method</th><th class="ta-right">Total</th></tr></thead>
          <tbody>${sales
            .map(
              (s) => `<tr>
                <td class="nowrap">${fmtDate(s.date)}</td>
                <td><div class="cell-name">${esc(s.product_name)}</div></td>
                <td>${s.member_name ? `<div class="member-cell">${avatar(s.member_name)}<span class="cell-name">${esc(s.member_name)}</span></div>` : `<span class="muted">Walk-in</span>`}</td>
                <td>${s.qty}</td>
                <td><span class="chip">${esc(s.method)}</span></td>
                <td class="ta-right amount-cell">${fmtMoney(s.total)}</td>
              </tr>`,
            )
            .join("")}</tbody>
        </table></div>`
      : `<div class="empty-mini">No sales yet.</div>`;

    const pendingOrders = orders.filter((o) => o.status === "pending");
    const ordersTable = pendingOrders.length
      ? `<div class="table-wrap"><table class="table">
          <thead><tr><th>Date</th><th>Member</th><th>Product</th><th>Qty</th><th class="ta-right">Total</th><th>Note</th><th class="ta-right">Actions</th></tr></thead>
          <tbody>${pendingOrders
            .map(
              (o) => `<tr>
                <td class="nowrap">${fmtDate(String(o.created_at || "").slice(0, 10))}</td>
                <td><div class="member-cell">${avatar(o.member_name)}<span class="cell-name">${esc(o.member_name)}</span></div></td>
                <td><span class="cell-name">${esc(o.product_name)}</span></td>
                <td>${o.qty}</td>
                <td class="ta-right amount-cell">${fmtMoney(o.total)}</td>
                <td><span class="muted">${esc(o.note || "—")}</span></td>
                <td class="ta-right"><div class="row-actions">${state.caps.manage_store ? `<button class="btn btn-primary btn-sm" data-fulfill-order="${o.id}">Fulfill</button>` : ""}<button class="btn btn-ghost btn-sm" data-cancel-order="${o.id}">Cancel</button></div></td>
              </tr>`,
            )
            .join("")}</tbody>
        </table></div>`
      : `<div class="empty-mini">No pending order requests.</div>`;

    $("#page").innerHTML = `
      <section class="card">
        <div class="card-head"><h3 class="card-title">Products</h3><span class="chip">${products.length} item${products.length === 1 ? "" : "s"}</span></div>
        ${prodTable}
      </section>
      <section class="card" id="orders-card">
        <div class="card-head"><h3 class="card-title">Order Requests</h3><span class="chip">${pendingOrders.length} pending</span></div>
        ${ordersTable}
      </section>
      <section class="card">
        <div class="card-head"><h3 class="card-title">Recent Sales</h3><span class="chip">Inventory &amp; supplements</span></div>
        ${salesTable}
      </section>`;

    const addP = $("#add-product");
    if (addP) addP.addEventListener("click", () => openProductModal());
    const saleBtn = $("#record-sale");
    if (saleBtn) saleBtn.addEventListener("click", () => openSaleModal(products));
    $("#orders-card").addEventListener("click", async (e) => {
      const ful = e.target.closest("[data-fulfill-order]");
      const can = e.target.closest("[data-cancel-order]");
      try {
        if (ful) {
          await api(`/orders/${ful.dataset.fulfillOrder}/fulfill`, { method: "POST", body: { method: "Cash" } });
          toast("Order fulfilled. Stock and sales updated.");
          await render();
        } else if (can) {
          await api(`/orders/${can.dataset.cancelOrder}/cancel`, { method: "POST" });
          toast("Order cancelled.");
          await render();
        }
      } catch (err) {
        toast(err.message, "err");
      }
    });
    $$("section", $("#page")).forEach((section) => {
      section.addEventListener("click", (e) => {
        const ed = e.target.closest("[data-edit-product]");
        const dl = e.target.closest("[data-del-product]");
        if (ed) {
          const p = products.find((x) => x.id === Number(ed.dataset.editProduct));
          if (p) openProductModal(p);
        }
        if (dl) {
          const p = products.find((x) => x.id === Number(dl.dataset.delProduct));
          if (p) {
            confirmModal({
              title: "Delete Product",
              message: `Delete <strong>${esc(p.name)}</strong>? Its sales history is removed too.`,
              confirmLabel: "Delete Product",
              onConfirm: async () => {
                await api(`/products/${p.id}`, { method: "DELETE" });
                closeModal();
                toast("Product deleted.");
                await render();
              },
            });
          }
        }
      });
    });

    function openProductModal(product = null) {
      const isEdit = !!product;
      const modal = openModal({
        title: isEdit ? "Edit Product" : "Add Product",
        subtitle: "Store inventory",
        body: `<form id="product-form" class="form">
          <label class="field"><span>Product name *</span><input class="input" name="name" required value="${esc(product?.name || "")}" placeholder="e.g. Whey Protein 1kg" /></label>
          <div class="form-row">
            <label class="field"><span>Category</span><input class="input" name="category" value="${esc(product?.category || "")}" placeholder="e.g. Supplements" /></label>
            <label class="field"><span>Price (₹) *</span><input class="input" type="number" name="price" min="0" step="1" required value="${product?.price ?? ""}" /></label>
          </div>
          <label class="field"><span>Stock *</span><input class="input" type="number" name="stock" min="0" step="1" required value="${product?.stock ?? 0}" /></label>
          <label class="check"><input type="checkbox" name="active" ${!product || product.active ? "checked" : ""} /><span>Available for sale</span></label>
          <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">${isEdit ? "Save Changes" : "Add Product"}</button></div>
        </form>`,
      });
      const form = $("#product-form", modal);
      $("[data-cancel]", form).addEventListener("click", closeModal);
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const payload = {
          name: String(fd.get("name") || "").trim(),
          category: String(fd.get("category") || "").trim(),
          price: Number(fd.get("price")),
          stock: Number(fd.get("stock")),
          active: fd.get("active") === "on",
        };
        try {
          if (isEdit) await api(`/products/${product.id}`, { method: "PUT", body: payload });
          else await api("/products", { method: "POST", body: payload });
          closeModal();
          toast(isEdit ? "Product updated." : "Product added.");
          await render();
        } catch (err) {
          toast(err.message, "err");
        }
      });
    }

    async function openSaleModal(productList) {
      const sellable = productList.filter((p) => p.active && Number(p.stock) > 0);
      if (!sellable.length) return toast("No product is in stock. Add stock first.", "err");
      let members = [];
      try {
        members = await api("/members");
      } catch {
        /* walk-in still works */
      }
      const modal = openModal({
        title: "Record Sale",
        subtitle: "Stock is reduced automatically",
        body: `<form id="sale-form" class="form">
          <label class="field"><span>Product *</span>
            <select class="input select" name="product_id" required>
              ${sellable.map((p) => `<option value="${p.id}">${esc(p.name)} — ${fmtMoney(p.price)} · ${p.stock} left</option>`).join("")}
            </select>
          </label>
          <div class="form-row">
            <label class="field"><span>Quantity *</span><input class="input" type="number" name="qty" min="1" step="1" required value="1" /></label>
            <label class="field"><span>Payment method *</span><select class="input select" name="method">${["Cash", "UPI", "Card", "Bank"].map((m) => `<option>${m}</option>`).join("")}</select></label>
          </div>
          <div class="form-row">
            <label class="field"><span>Buyer (optional)</span><select class="input select" name="member_id">${options(members.map((m) => ({ value: m.id, label: `${m.name} — ${m.phone}` })), "", "Walk-in customer")}</select></label>
            <label class="field"><span>Date *</span><input class="input" type="date" name="date" required value="${todayISO()}" /></label>
          </div>
          <div class="renew-summary" id="sale-total"></div>
          <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">Save Sale</button></div>
        </form>`,
      });
      const form = $("#sale-form", modal);
      const prodSel = $("[name=product_id]", form);
      const qtyInput = $("[name=qty]", form);
      const totalBox = $("#sale-total", form);
      const updateTotal = () => {
        const p = sellable.find((x) => x.id === Number(prodSel.value));
        const qty = Math.max(0, Number(qtyInput.value) || 0);
        if (!p) {
          totalBox.innerHTML = "";
          return;
        }
        totalBox.innerHTML = `<div><span>Total</span><strong class="red">${fmtMoney(p.price * qty)}</strong></div><div><span>Stock after sale</span><strong>${p.stock - qty}</strong></div>`;
      };
      prodSel.addEventListener("change", updateTotal);
      qtyInput.addEventListener("input", updateTotal);
      updateTotal();
      $("[data-cancel]", form).addEventListener("click", closeModal);
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        try {
          const res = await api("/sales", {
            method: "POST",
            body: {
              product_id: Number(fd.get("product_id")),
              qty: Number(fd.get("qty")),
              method: String(fd.get("method") || "Cash"),
              member_id: fd.get("member_id") ? Number(fd.get("member_id")) : null,
              date: String(fd.get("date") || ""),
            },
          });
          closeModal();
          toast(`Sale recorded · ${fmtMoney(res.total)}`);
          await render();
        } catch (err) {
          toast(err.message, "err");
        }
      });
    }
  }

  /* =============================== INSIGHTS =========================== */
  async function renderInsights() {
    setTopbar("Insights", longDate(), "");
    const [d, auditRows, advisor, feedback] = await Promise.all([
      api("/insights"),
      state.caps.view_audit ? api("/audit") : Promise.resolve([]),
      api("/ai/advisor").catch(() => ({ tips: [] })),
      api("/feedback").catch(() => ({ items: [], avg: 0, count: 0 })),
    ]);
    const advisorHtml = advisor.tips && advisor.tips.length
      ? `<section class="card advisor-card">
          <div class="card-head"><h3 class="card-title">${ic.spark} AI Business Advisor</h3><span class="chip">Smart tips from your live data</span></div>
          <div class="advisor-list">${advisor.tips
            .map(
              (t) => `<a class="advisor-tip tone-${esc(t.tone)}" href="${esc(t.href || "#/insights")}">
                <span class="advisor-dot"></span>
                <span class="advisor-text"><strong>${esc(t.title)}</strong><span>${esc(t.text)}</span></span>
              </a>`,
            )
            .join("")}</div>
        </section>`
      : "";
    const maxPlan = Math.max(1, ...d.planSplit.map((p) => Number(p.n) || 0));
    const planRows = d.planSplit.length
      ? d.planSplit
          .map(
            (p) => `<div class="split-row">
              <div class="split-top"><span>${esc(p.name)}</span><strong>${p.n} active</strong></div>
              <div class="split-track"><div class="split-bar" style="width:${Math.round((Number(p.n) / maxPlan) * 100)}%"></div></div>
            </div>`,
          )
          .join("")
      : `<div class="empty-mini">No plans yet.</div>`;

    const topRows = d.topMembers.length
      ? d.topMembers
          .map(
            (m, i) => `<tr>
              <td><span class="rank">#${i + 1}</span></td>
              <td><div class="member-cell">${avatar(m.name)}<span class="cell-name">${esc(m.name)}</span></div></td>
              <td>${m.payments} payment${Number(m.payments) === 1 ? "" : "s"}</td>
              <td class="ta-right amount-cell">${fmtMoney(m.total)}</td>
            </tr>`,
          )
          .join("")
      : `<tr><td colspan="4"><div class="empty-mini">No payments yet.</div></td></tr>`;

    const methodRows = d.methods.length
      ? d.methods.map((m) => `<span class="chip">${esc(m.method)} · ${fmtMoney(m.total)}</span>`).join(" ")
      : `<span class="muted">No payments yet.</span>`;

    const boardRows = (d.leaderboard || []).length
      ? d.leaderboard
          .map(
            (m, i) => `<tr>
              <td><span class="rank">#${i + 1}</span></td>
              <td><div class="member-cell">${avatar(m.name)}<span class="cell-name">${esc(m.name)}</span></div></td>
              <td class="ta-right"><strong>${m.visits}</strong> visit${Number(m.visits) === 1 ? "" : "s"}</td>
              <td class="nowrap muted">${m.last_visit ? fmtDate(m.last_visit) : "—"}</td>
            </tr>`,
          )
          .join("")
      : `<tr><td colspan="4"><div class="empty-mini">No check-ins this month yet.</div></td></tr>`;

    const referralRows = (d.referrals || []).length
      ? d.referrals
          .map(
            (r, i) => `<tr>
              <td><span class="rank">#${i + 1}</span></td>
              <td><span class="cell-name">${esc(r.referred_by)}</span></td>
              <td class="ta-right"><strong>${r.n}</strong> referral${Number(r.n) === 1 ? "" : "s"}</td>
            </tr>`,
          )
          .join("")
      : `<tr><td colspan="3"><div class="empty-mini">No referrals recorded yet. Fill “Referred by” when you add a member.</div></td></tr>`;

    const auditHtml = state.caps.view_audit
      ? `<section class="card">
          <div class="card-head"><h3 class="card-title">Audit Log</h3><span class="chip">Last ${auditRows.length} actions</span></div>
          ${
            auditRows.length
              ? `<div class="table-wrap"><table class="table">
                  <thead><tr><th>Time (UTC)</th><th>User</th><th>Role</th><th>Action</th><th>Detail</th></tr></thead>
                  <tbody>${auditRows
                    .map(
                      (a) => `<tr>
                        <td class="nowrap muted">${esc(String(a.created_at || "").replace("T", " ").slice(0, 16))}</td>
                        <td><span class="cell-name">${esc(a.user_name || "—")}</span></td>
                        <td><span class="chip">${esc(a.role || "—")}</span></td>
                        <td>${esc(a.action || "—")}</td>
                        <td><span class="muted">${esc(a.detail || "—")}</span></td>
                      </tr>`,
                    )
                    .join("")}</tbody>
                </table></div>`
              : `<div class="empty-mini">No activity yet.</div>`
          }
        </section>`
      : "";

    $("#page").innerHTML = `
      <section class="stats-grid">
        ${statCard("Total Revenue", fmtMoney(d.totals.revenueTotal), ic.money, `${d.totals.paymentsCount} payment${d.totals.paymentsCount === 1 ? "" : "s"} all time`)}
        ${statCard("Members", d.totals.membersTotal, ic.users, `${d.totals.bookingsToday} class booking${d.totals.bookingsToday === 1 ? "" : "s"} today`)}
        ${statCard("Check-Ins This Month", d.totals.attendanceThisMonth, ic.clock, "All members")}
        ${statCard("Active Trainers", d.totals.trainersCount, ic.dumbbell, "Coaching staff")}
      </section>

      <section class="stats-grid">
        ${statCard("Revenue This Month", fmtMoney(d.totals.revenueThisMonth), ic.card, "Payments received")}
        ${statCard("Expenses This Month", fmtMoney(d.totals.expensesThisMonth), ic.wallet, `${fmtMoney(d.totals.expensesTotal)} all time`)}
        ${statCard("Net This Month", fmtMoney(d.totals.netThisMonth), ic.chart, "Revenue minus expenses")}
      </section>

      ${advisorHtml}

      <section class="card" id="ai-insights-card">
        <div class="card-head"><h3 class="card-title">${ic.spark} AI Deep Insights</h3><span class="chip">Powered by AI</span></div>
        <div id="ai-insights-body" class="empty-mini">Click below to generate AI insights from your live data.</div>
        <div class="modal-actions" style="justify-content:flex-start;margin-top:10px">
          <button class="btn btn-primary btn-sm" id="ai-insights-btn">Generate Insights</button>
        </div>
      </section>

      <section class="card">
        <div class="card-head"><h3 class="card-title">Revenue — Last 12 Months</h3><span class="chip">Payments</span></div>
        ${chartBars(d.monthly, true)}
      </section>

      <section class="grid-2">
        <div class="card">
          <div class="card-head"><h3 class="card-title">Check-Ins — Last 7 Days</h3><span class="chip">Attendance</span></div>
          ${chartBars(d.attendance7)}
        </div>
        <div class="card">
          <div class="card-head"><h3 class="card-title">Active Members by Plan</h3></div>
          <div class="split-list">${planRows}</div>
          <div class="card-head" style="margin-top:20px;margin-bottom:10px"><h3 class="card-title">Payment Methods</h3></div>
          <div class="chip-row">${methodRows}</div>
        </div>
      </section>

      <section class="grid-2">
        <div class="card">
          <div class="card-head"><h3 class="card-title">Leaderboard — Most Visits This Month</h3></div>
          <div class="table-wrap"><table class="table">
            <thead><tr><th></th><th>Member</th><th class="ta-right">Visits</th><th>Last Visit</th></tr></thead>
            <tbody>${boardRows}</tbody>
          </table></div>
        </div>
        <div class="card">
          <div class="card-head"><h3 class="card-title">Top Referrers</h3></div>
          <div class="table-wrap"><table class="table">
            <thead><tr><th></th><th>Referred By</th><th class="ta-right">Joined</th></tr></thead>
            <tbody>${referralRows}</tbody>
          </table></div>
        </div>
      </section>

      <section class="card">
        <div class="card-head"><h3 class="card-title">Top Members by Revenue</h3></div>
        <div class="table-wrap"><table class="table">
          <thead><tr><th></th><th>Member</th><th>Payments</th><th class="ta-right">Total Paid</th></tr></thead>
          <tbody>${topRows}</tbody>
        </table></div>
      </section>

      <section class="card" id="feedback-card">
        <div class="card-head"><h3 class="card-title">Member Feedback</h3><span class="chip">${feedback.count ? `Average ${Number(feedback.avg).toFixed(1)} / 5 · ${feedback.count} review${feedback.count === 1 ? "" : "s"}` : "No reviews yet"}</span></div>
        ${
          feedback.items.length
            ? `<div class="feedback-admin-list">${feedback.items
                .map(
                  (f) => `<div class="feedback-item">
                    <div class="fb-top"><strong>${esc(f.member_name)}</strong> <span class="stars">${"★".repeat(Number(f.rating) || 0)}</span> <span class="muted">· ${fmtStamp(f.created_at)}</span>${state.me && state.me.role === "owner" ? `<button type="button" class="icon-btn danger" data-del-feedback="${f.id}" title="Delete feedback" aria-label="Delete feedback">${ic.trash}</button>` : ""}</div>
                    ${f.comment ? `<div class="muted">${esc(f.comment)}</div>` : ""}
                  </div>`,
                )
                .join("")}</div>`
            : `<div class="empty-mini">No feedback yet. Members can send a rating and comment from their dashboard.</div>`
        }
      </section>

      ${auditHtml}`;
    const aiBtn = $("#ai-insights-btn");
    if (aiBtn) {
      aiBtn.addEventListener("click", async () => {
        const body = $("#ai-insights-body");
        if (body) body.innerHTML = `<div class="empty-mini">Generating insights…</div>`;
        try {
          const r = await api("/ai/insights", { method: "POST" });
          if (body) body.innerHTML = `<div style="white-space:pre-wrap;font-size:13px">${esc(r.content)}</div>`;
        } catch (e) {
          if (body) body.innerHTML = `<div class="empty-mini">${esc(e.message)}</div>`;
          toast(e.message, "err");
        }
      });
    }

    const fbCard = $("#feedback-card");
    if (fbCard) {
      fbCard.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-del-feedback]");
        if (!btn) return;
        confirmModal({
          title: "Delete Feedback",
          message: "Delete this feedback? This cannot be undone.",
          confirmLabel: "Delete Feedback",
          onConfirm: async () => {
            try {
              await api(`/feedback/${btn.dataset.delFeedback}`, { method: "DELETE" });
              closeModal();
              toast("Feedback deleted.");
              await render();
            } catch (err) {
              toast(err.message, "err");
            }
          },
        });
      });
    }
  }

  /* =============================== SETTINGS =========================== */
  async function renderSettings() {
    setTopbar("Settings", longDate(), "");
    const [gym, users, announcements, audit, members, smtp, emailLog, families] = await Promise.all([
      api("/settings"),
      api("/users"),
      api("/announcements"),
      api("/audit"),
      api("/members"),
      api("/smtp").catch(() => ({ host: "", port: 587, secure: false, user: "", from_name: "", from_email: "", enabled: false, has_pass: false, ready: false })),
      api("/email-log").catch(() => []),
      api("/families").catch(() => []),
    ]);
    const emailLogHtml = emailLog.length
      ? `<div class="table-wrap" style="margin-top:14px"><table class="table">
          <thead><tr><th>When (UTC)</th><th>To</th><th>Subject</th><th>Status</th><th>Error</th></tr></thead>
          <tbody>${emailLog
            .map(
              (e) => `<tr>
                <td class="nowrap muted">${esc(String(e.created_at || "").replace("T", " ").slice(0, 16))}</td>
                <td class="nowrap">${esc(e.to_addr)}</td>
                <td>${esc(e.subject || "—")}</td>
                <td>${e.status === "sent" ? pill("active", "Sent") : pill("expired", "Failed")}</td>
                <td><span class="muted">${esc(e.error || "—")}</span></td>
              </tr>`,
            )
            .join("")}</tbody>
        </table></div>`
      : `<div class="empty-mini" style="margin-top:12px">No emails sent yet.</div>`;

    const usersTable = users.length
      ? `<div class="table-wrap"><table class="table">
          <thead><tr><th>Name</th><th>Username</th><th>Mobile</th><th>Role</th><th>Status</th><th class="ta-right">Actions</th></tr></thead>
          <tbody>${users
            .map(
              (u) => `<tr>
                <td><div class="member-cell">${avatar(u.name)}<span class="cell-name">${esc(u.name)}</span></div></td>
                <td><span class="cell-sub">${esc(u.username)}</span></td>
                <td><span class="cell-sub">${esc(u.phone || "—")}</span></td>
                <td>${pill(u.role === "owner" ? "expired" : u.role === "member" ? "frozen" : "active", cap(u.role))}</td>
                <td>${u.active ? pill("active", "Active") : pill("inactive", "Disabled")}</td>
                <td class="ta-right"><div class="row-actions">
                  <button class="icon-btn" data-edit-user="${u.id}" title="Edit account">${ic.edit}</button>
                  <button class="icon-btn danger" data-del-user="${u.id}" title="Delete account">${ic.trash}</button>
                </div></td>
              </tr>`,
            )
            .join("")}</tbody>
        </table></div>`
      : `<div class="empty-mini">No accounts.</div>`;

    const annList = announcements.length
      ? announcements
          .map(
            (a) => `<div class="exp-row">
              <div class="exp-info"><div class="exp-name">${esc(a.title)} ${a.active ? "" : `<span class="muted">(hidden)</span>`}</div><div class="exp-sub">${esc(a.body)}</div><div class="exp-sub">${fmtStamp(a.created_at)}</div></div>
              <button class="icon-btn danger" data-del-ann="${a.id}" title="Delete announcement">${ic.trash}</button>
            </div>`,
          )
          .join("")
      : `<div class="empty-mini">No announcements.</div>`;

    const auditList = audit.length
      ? `<div class="table-wrap"><table class="table">
          <thead><tr><th>When</th><th>User</th><th>Action</th><th>Detail</th></tr></thead>
          <tbody>${audit
            .map(
              (a) => `<tr>
                <td class="nowrap cell-sub">${fmtStamp(a.created_at)}</td>
                <td><div class="cell-name">${esc(a.user_name)}</div><div class="cell-sub">${esc(a.role)}</div></td>
                <td><span class="chip">${esc(a.action)}</span></td>
                <td>${esc(a.detail)}</td>
              </tr>`,
            )
            .join("")}</tbody>
        </table></div>`
      : `<div class="empty-mini">No activity yet.</div>`;

    $("#page").innerHTML = `
      <section class="card">
        <div class="card-head"><h3 class="card-title">Gym Profile</h3><span class="chip">Shown on receipts &amp; passes</span></div>
        <form id="gym-form" class="form">
          <div class="form-row">
            <label class="field"><span>Gym name *</span><input class="input" name="gym_name" required value="${esc(gym.gym_name || "")}" /></label>
            <label class="field"><span>Tagline / city</span><input class="input" name="tagline" value="${esc(gym.tagline || "")}" /></label>
          </div>
          <label class="field"><span>Address</span><input class="input" name="address" value="${esc(gym.address || "")}" /></label>
          <div class="form-row">
            <label class="field"><span>Phone</span><input class="input" name="phone" value="${esc(gym.phone || "")}" /></label>
            <label class="field"><span>Email</span><input class="input" type="email" name="email" value="${esc(gym.email || "")}" /></label>
          </div>
          <label class="field"><span>UPI ID (for QR payments)</span><input class="input" name="upi_id" placeholder="yourname@upi" value="${esc(gym.upi_id || "")}" /></label>
          <div class="modal-actions"><button type="submit" class="btn btn-primary">Save Profile</button></div>
        </form>
      </section>

      <section class="card" id="families-card">
        <div class="card-head"><h3 class="card-title">Family Memberships</h3><span class="chip">${families.length} group${families.length === 1 ? "" : "s"}</span></div>
        <div class="exp-list">
          ${families.length ? families.map((f) => `<div class="exp-row"><div class="exp-info"><div class="exp-name">${esc(f.name)}</div><div class="exp-sub">Head: ${esc(f.head_name || "—")} · Discount ${Number(f.discount_percent || 0)}%</div></div><button class="icon-btn danger" data-del-family="${f.id}" title="Delete">${ic.trash}</button></div>`).join("") : `<div class="empty-mini">No family groups yet.</div>`}
        </div>
        <form id="family-form" class="form" style="margin-top:12px">
          <div class="form-row">
            <label class="field"><span>Name *</span><input class="input" name="name" required placeholder="Sharma family" /></label>
            <label class="field"><span>Head member</span>
              <select class="input select" name="head_member_id">
                <option value="">None</option>
                ${members.map((m) => `<option value="${m.id}">${esc(m.name)}</option>`).join("")}
              </select>
            </label>
          </div>
          <label class="field"><span>Discount %</span><input class="input" type="number" name="discount_percent" min="0" max="100" value="0" /></label>
          <div class="modal-actions" style="justify-content:flex-start"><button type="submit" class="btn btn-primary">Create Family Group</button></div>
        </form>
      </section>

      <section class="card" id="smtp-card">
        <div class="card-head">
          <h3 class="card-title">Email (SMTP)</h3>
          <span class="pill ${smtp.ready ? "pill-active" : smtp.enabled ? "pill-expiring" : "pill-inactive"}">${smtp.ready ? "Ready" : smtp.enabled ? "Check details" : "Not set up"}</span>
        </div>
        <form id="smtp-form" class="form">
          <div class="form-row">
            <label class="field"><span>SMTP host *</span><input class="input" name="host" value="${esc(smtp.host)}" placeholder="e.g. smtp.gmail.com" /></label>
            <label class="field"><span>Port *</span><input class="input" type="number" name="port" min="1" max="65535" required value="${Number(smtp.port) || 587}" /></label>
          </div>
          <div class="form-row">
            <label class="field"><span>Security *</span>
              <select class="input select" name="secure">
                <option value="0" ${!smtp.secure ? "selected" : ""}>STARTTLS (usually port 587)</option>
                <option value="1" ${smtp.secure ? "selected" : ""}>SSL/TLS (usually port 465)</option>
              </select>
            </label>
            <label class="field"><span>Username</span><input class="input" name="user" value="${esc(smtp.user)}" placeholder="e.g. you@gmail.com" autocomplete="off" /></label>
          </div>
          <div class="form-row">
            <label class="field"><span>Password / App password</span><input class="input" type="password" name="pass" placeholder="${smtp.has_pass ? "Saved — leave empty to keep" : "Your SMTP or app password"}" autocomplete="new-password" /></label>
            <label class="field"><span>From email *</span><input class="input" type="email" name="from_email" value="${esc(smtp.from_email || gym.email || "")}" placeholder="e.g. gym@example.com" /></label>
          </div>
          <label class="field"><span>From name</span><input class="input" name="from_name" value="${esc(smtp.from_name || gym.gym_name || "")}" placeholder="e.g. All Body Fitness" /></label>
          <label class="check"><input type="checkbox" name="enabled" ${smtp.enabled ? "checked" : ""} /><span>Turn on email sending</span></label>
          <p class="cell-sub">For Gmail, turn on 2-step verification and use an App Password. Any SMTP provider works (Brevo, Zoho, Mailgun, Resend SMTP, or your hosting SMTP). The password is saved in the database and is never shown again.</p>
          <div class="modal-actions" style="justify-content:flex-start"><button type="submit" class="btn btn-primary">Save Email Settings</button><button type="button" class="btn btn-ghost" id="send-test-email">${ic.mail} Send Test Email</button></div>
        </form>
        <div class="card-head" style="margin-top:18px"><h3 class="card-title">Recent Emails</h3><span class="chip">Last 20</span></div>
        ${emailLogHtml}
      </section>

      <section class="card">
        <div class="card-head"><h3 class="card-title">Staff Accounts</h3><button class="btn btn-primary btn-sm" id="add-user">${ic.plus} Add Account</button></div>
        ${usersTable}
        <p class="cell-sub" style="margin-top:12px">Roles: <strong>Owner</strong> sees everything. <strong>Reception</strong> handles members, payments, attendance and store. <strong>Trainer</strong> handles training and coaching. <strong>Member</strong> sees only their own profile, pass, payments, attendance and plans.</p>
      </section>

      <section class="card">
        <div class="card-head"><h3 class="card-title">Announcements</h3><button class="btn btn-primary btn-sm" id="add-ann">${ic.plus} Post Announcement</button></div>
        <div class="exp-list">${annList}</div>
      </section>

      <section class="card" id="backup-card">
        <div class="card-head"><h3 class="card-title">Data &amp; Backup</h3><span class="chip">Export and import</span></div>
        <div class="quick-row">
          <a class="btn btn-ghost" href="/api/members/export/csv" download>${ic.download} Members CSV</a>
          <a class="btn btn-ghost" href="/api/payments/export/csv" download>${ic.download} Payments CSV</a>
          <a class="btn btn-ghost" href="/api/expenses/export/csv" download>${ic.download} Expenses CSV</a>
          <a class="btn btn-ghost" href="/api/leads/export/csv" download>${ic.download} Leads CSV</a>
          <a class="btn btn-ghost" href="/api/attendance/export/csv" download>${ic.download} Attendance CSV</a>
          <a class="btn btn-ghost" href="/api/sales/export/csv" download>${ic.download} Store Sales CSV</a>
          <a class="btn btn-primary" href="/api/export/backup.json" download>${ic.download} Full Backup (JSON)</a>
        </div>
        <div style="margin-top:16px;max-width:520px">
          <label class="field"><span>Import Members from CSV</span><input type="file" id="import-csv" accept=".csv,text/csv" class="input" /></label>
          <p class="cell-sub">Header row: <code>name, phone, email, gender, plan, start_date, notes, referred_by</code>. The plan name must match a plan. Unknown plans use the first plan. Phone numbers already in the gym are skipped.</p>
        </div>
      </section>

      <section class="grid-2">
        <div class="card">
          <div class="card-head"><h3 class="card-title">Change My Password</h3></div>
          <form id="pwd-form" class="form">
            <label class="field"><span>Current password *</span><input class="input" type="password" name="current" required autocomplete="current-password" /></label>
            <div class="form-row">
              <label class="field"><span>New password *</span><input class="input" type="password" name="next" required minlength="6" autocomplete="new-password" /></label>
              <label class="field"><span>Confirm new password *</span><input class="input" type="password" name="confirm" required minlength="6" autocomplete="new-password" /></label>
            </div>
            <div class="modal-actions"><button type="submit" class="btn btn-primary">Update Password</button></div>
          </form>
        </div>
        <div class="card">
          <div class="card-head"><h3 class="card-title">Account Tips</h3></div>
          <ul class="tips">
            <li>The default owner login is <strong>owner</strong> with password <strong>abf123</strong>. Change it now.</li>
            <li>Demo logins: <strong>reception</strong>, <strong>reception2</strong>, <strong>trainer</strong>, <strong>trainer2</strong>, <strong>member</strong>, <strong>member2</strong>. The password is <strong>abf123</strong>. Change or delete them before real use.</li>
            <li>Give trainers a Trainer account. Give front desk staff a Reception account.</li>
            <li>Link a Member account to a member so they can see their QR pass and plans.</li>
            <li>Every change is written to the audit log below.</li>
          </ul>
        </div>
      </section>

      <section class="card">
        <div class="card-head"><h3 class="card-title">Audit Log</h3><span class="chip">Last 40 actions</span></div>
        ${auditList}
      </section>`;

    /* gym profile */
    const gymForm = $("#gym-form");
    gymForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(gymForm);
      try {
        state.gym = await api("/settings", {
          method: "PUT",
          body: {
            gym_name: String(fd.get("gym_name") || "").trim(),
            tagline: String(fd.get("tagline") || "").trim(),
            address: String(fd.get("address") || "").trim(),
            phone: String(fd.get("phone") || "").trim(),
            email: String(fd.get("email") || "").trim(),
            upi_id: String(fd.get("upi_id") || "").trim(),
          },
        });
        toast("Gym profile saved.");
        await render();
      } catch (err) {
        toast(err.message, "err");
      }
    });

    /* family groups */
    const familyForm = $("#family-form");
    if (familyForm) {
      familyForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(familyForm);
        try {
          await api("/families", {
            method: "POST",
            body: {
              name: String(fd.get("name") || "").trim(),
              head_member_id: Number(fd.get("head_member_id") || 0) || null,
              discount_percent: Number(fd.get("discount_percent") || 0),
            },
          });
          toast("Family group created.");
          await render();
        } catch (err) {
          toast(err.message, "err");
        }
      });
    }
    document.querySelectorAll("[data-del-family]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-del-family");
        try {
          await api(`/families/${id}`, { method: "DELETE" });
          toast("Family group deleted.");
          await render();
        } catch (err) {
          toast(err.message, "err");
        }
      });
    });

    /* smtp */
    const smtpForm = $("#smtp-form");
    smtpForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(smtpForm);
      try {
        await api("/smtp", {
          method: "PUT",
          body: {
            host: String(fd.get("host") || "").trim(),
            port: Number(fd.get("port")),
            secure: String(fd.get("secure") || "0") === "1",
            user: String(fd.get("user") || "").trim(),
            pass: String(fd.get("pass") || ""),
            from_name: String(fd.get("from_name") || "").trim(),
            from_email: String(fd.get("from_email") || "").trim(),
            enabled: fd.get("enabled") === "on",
          },
        });
        toast("Email settings saved.");
        await render();
      } catch (err) {
        toast(err.message, "err");
      }
    });
    $("#send-test-email").addEventListener("click", () => {
      openEmailModal({ title: "Send Test Email", subtitle: "Checks your saved SMTP settings", to: smtp.from_email || gym.email || "", test: true });
    });

    /* change password */
    const pwdForm = $("#pwd-form");
    pwdForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(pwdForm);
      if (String(fd.get("next")) !== String(fd.get("confirm"))) return toast("New passwords do not match.", "err");
      try {
        await api("/auth/change-password", {
          method: "POST",
          body: { current: String(fd.get("current") || ""), next: String(fd.get("next") || "") },
        });
        pwdForm.reset();
        toast("Password updated.");
      } catch (err) {
        toast(err.message, "err");
      }
    });

    /* CSV import */
    const importInput = $("#import-csv");
    if (importInput) {
      importInput.addEventListener("change", async () => {
        const file = importInput.files && importInput.files[0];
        if (!file) return;
        try {
          const rows = parseCsv(await file.text());
          if (!rows.length) return toast("No rows found in the file. Check the header row.", "err");
          const res = await api("/members/import", { method: "POST", body: { rows } });
          toast(`Imported ${res.imported} member${res.imported === 1 ? "" : "s"}.` + (res.skipped && res.skipped.length ? ` Skipped ${res.skipped.length}.` : ""));
          await render();
        } catch (err) {
          toast(err.message, "err");
        }
      });
    }

    /* users */
    $("#add-user").addEventListener("click", () => openUserModal());
    const usersCard = $("#add-user").closest(".card");
    usersCard.addEventListener("click", (e) => {
      const ed = e.target.closest("[data-edit-user]");
      const dl = e.target.closest("[data-del-user]");
      if (ed) {
        const u = users.find((x) => x.id === Number(ed.dataset.editUser));
        if (u) openUserModal(u);
      }
      if (dl) {
        const u = users.find((x) => x.id === Number(dl.dataset.delUser));
        if (u) {
          confirmModal({
            title: "Delete Account",
            message: `Delete the account <strong>${esc(u.username)}</strong> (${esc(u.name)})?`,
            confirmLabel: "Delete Account",
            onConfirm: async () => {
              await api(`/users/${u.id}`, { method: "DELETE" });
              closeModal();
              toast("Account deleted.");
              await render();
            },
          });
        }
      }
    });

    function openUserModal(user = null) {
      const isEdit = !!user;
      const roleOpts = [
        { value: "owner", label: "Owner" },
        { value: "reception", label: "Reception" },
        { value: "trainer", label: "Trainer" },
        { value: "member", label: "Member" },
        { value: "store", label: "Store Manager" },
        { value: "auditor", label: "Auditor (read-only)" },
      ];
      const memberOpts = members.map((m) => ({ value: m.id, label: `${m.name} — ${m.phone}` }));
      const modal = openModal({
        title: isEdit ? "Edit Account" : "Add Account",
        subtitle: "Staff & member logins",
        body: `<form id="user-form" class="form">
          <div class="form-row">
            <label class="field"><span>Display name *</span><input class="input" name="name" required value="${esc(user?.name || "")}" /></label>
            <label class="field"><span>Username *</span><input class="input" name="username" required value="${esc(user?.username || "")}" placeholder="e.g. reception1" autocomplete="off" /></label>
          </div>
          <div class="form-row">
            <label class="field"><span>Mobile number *</span><input class="input" name="phone" required value="${esc(user?.phone || "")}" placeholder="e.g. 9876543210" autocomplete="off" /></label>
            <label class="field"><span>Email (for email sign-in)</span><input class="input" type="email" name="email" value="${esc(user?.email || "")}" placeholder="name@example.com" autocomplete="off" /></label>
          </div>
          <label class="field"><span>Address *</span><textarea class="input" name="address" rows="2" required placeholder="Full address">${esc(user?.address || "")}</textarea></label>
          <div class="form-row">
            <label class="field"><span>Role *</span><select class="input select" name="role" id="user-role">${options(roleOpts, user?.role || "reception")}</select></label>
            <label class="field"><span>${isEdit ? "New password (optional)" : "Password *"}</span><input class="input" type="password" name="password" ${isEdit ? "" : "required"} minlength="6" autocomplete="new-password" placeholder="${isEdit ? "Leave empty to keep current" : "At least 6 characters"}" /></label>
          </div>
          <label class="field" id="user-member-field" style="${user?.role === "member" ? "" : "display:none"}"><span>Linked member *</span><select class="input select" name="member_id">${options(memberOpts, user?.member_id ?? "", "Select member...")}</select></label>
          ${isEdit ? `<label class="check"><input type="checkbox" name="active" ${user.active ? "checked" : ""} /><span>Account is active</span></label>` : ""}
          <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">${isEdit ? "Save Changes" : "Create Account"}</button></div>
        </form>`,
      });
      const form = $("#user-form", modal);
      const roleSel = $("#user-role", modal);
      const phoneField = form.querySelector('[name="phone"]');
      const addressField = form.querySelector('[name="address"]');
      const syncRequired = () => {
        const isMember = roleSel.value === "member";
        $("#user-member-field", modal).style.display = isMember ? "" : "none";
        if (phoneField) phoneField.required = !isMember;
        if (addressField) addressField.required = !isMember;
      };
      roleSel.addEventListener("change", syncRequired);
      syncRequired();
      $("[data-cancel]", form).addEventListener("click", closeModal);
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        const payload = {
          name: String(fd.get("name") || "").trim(),
          username: String(fd.get("username") || "").trim().toLowerCase(),
          email: String(fd.get("email") || "").trim(),
          phone: String(fd.get("phone") || "").trim(),
          address: String(fd.get("address") || "").trim(),
          role: String(fd.get("role") || "reception"),
          password: String(fd.get("password") || ""),
          member_id: fd.get("member_id") ? Number(fd.get("member_id")) : null,
          active: isEdit ? fd.get("active") === "on" : true,
        };
        try {
          if (isEdit) await api(`/users/${user.id}`, { method: "PUT", body: payload });
          else await api("/users", { method: "POST", body: payload });
          closeModal();
          toast(isEdit ? "Account updated." : "Account created.");
          await render();
        } catch (err) {
          toast(err.message, "err");
        }
      });
    }

    /* announcements */
    $("#add-ann").addEventListener("click", () => {
      const modal = openModal({
        title: "Post Announcement",
        subtitle: "Shown on every dashboard",
        body: `<form id="ann-form" class="form">
          <label class="field"><span>Title *</span><input class="input" name="title" required placeholder="e.g. New morning batch" /></label>
          <label class="field"><span>Message *</span><textarea class="input" name="body" rows="3" required></textarea></label>
          <label class="check"><input type="checkbox" name="active" checked /><span>Show on dashboards</span></label>
          ${smtp.ready ? `<label class="check"><input type="checkbox" name="email" /><span>Also email all active members with an email address</span></label>` : `<p class="cell-sub">Set up SMTP email in Settings above to email announcements to members.</p>`}
          <div class="modal-actions"><button type="button" class="btn btn-ghost" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">Post</button></div>
        </form>`,
      });
      const form = $("#ann-form", modal);
      $("[data-cancel]", form).addEventListener("click", closeModal);
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        try {
          const res = await api("/announcements", {
            method: "POST",
            body: {
              title: String(fd.get("title") || "").trim(),
              body: String(fd.get("body") || "").trim(),
              active: fd.get("active") === "on",
              email: fd.get("email") === "on",
            },
          });
          closeModal();
          toast(res.emailed ? `Announcement posted · emailed to ${res.emailed} member${res.emailed === 1 ? "" : "s"}${res.email_failed ? ` (${res.email_failed} failed)` : ""}.` : "Announcement posted.");
          await render();
        } catch (err) {
          toast(err.message, "err");
        }
      });
    });
    const annCard = $("#add-ann").closest(".card");
    annCard.addEventListener("click", (e) => {
      const dl = e.target.closest("[data-del-ann]");
      if (!dl) return;
      const a = announcements.find((x) => x.id === Number(dl.dataset.delAnn));
      if (!a) return;
      confirmModal({
        title: "Delete Announcement",
        message: `Delete <strong>${esc(a.title)}</strong>?`,
        confirmLabel: "Delete",
        onConfirm: async () => {
          await api(`/announcements/${a.id}`, { method: "DELETE" });
          closeModal();
          toast("Announcement deleted.");
          await render();
        },
      });
    });
  }

  /* =============================== ACCOUNT ============================ */
  async function renderAccount() {
    const me = state.me || {};
    const roleLabels = { owner: "Owner", reception: "Reception", trainer: "Trainer", member: "Member", store: "Store Manager", auditor: "Auditor (read-only)" };
    setTopbar("Account", longDate(), `<button class="btn btn-ghost" data-logout>${ic.logout} Sign Out</button>`);
    $("#page").innerHTML = `
      <section class="grid-2">
        <div class="card">
          <div class="card-head"><h3 class="card-title">My Profile</h3></div>
          <div class="profile-row">${avatar(me.name || "User")}<div><div class="rw-name">${esc(me.name || "—")}</div><div class="rw-sub">@${esc(me.username || "—")} · ${esc(roleLabels[me.role] || me.role || "")}</div></div></div>
          <p class="muted" style="margin-top:12px">Signed in to ${esc(state.gym.gym_name || "All Body Fitness")}. Use the form to change your password.</p>
        </div>
        <div class="card">
          <div class="card-head"><h3 class="card-title">Change Password</h3></div>
          <form id="account-form" class="form">
            <label class="field"><span>Current password *</span><input class="input" type="password" name="current" required autocomplete="current-password" /></label>
            <div class="form-row">
              <label class="field"><span>New password *</span><input class="input" type="password" name="password" required minlength="6" autocomplete="new-password" placeholder="At least 6 characters" /></label>
              <label class="field"><span>Confirm new password *</span><input class="input" type="password" name="confirm" required minlength="6" autocomplete="new-password" /></label>
            </div>
            <div class="modal-actions"><button type="submit" class="btn btn-primary">Update Password</button></div>
          </form>
        </div>
      </section>`;
    const form = $("#account-form");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const password = String(fd.get("password") || "");
      if (password !== String(fd.get("confirm") || "")) return toast("New passwords do not match.", "err");
      try {
        await api("/auth/change-password", {
          method: "POST",
          body: { current: String(fd.get("current") || ""), next: password },
        });
        form.reset();
        toast("Password updated.");
      } catch (err) {
        toast(err.message, "err");
      }
    });
  }

  /* ------------------------------- boot ------------------------------- */
  document.addEventListener("click", (e) => {
    const wrap = $("#notif-wrap");
    if (wrap && !wrap.contains(e.target)) {
      const p = $("#notif-panel");
      if (p) p.setAttribute("hidden", "");
      const b = $("#bell-btn");
      if (b) b.classList.remove("active");
    }
    const lo = e.target.closest("[data-logout]");
    if (lo) {
      e.preventDefault();
      logout();
    }
  });

  window.addEventListener("hashchange", () => {
    document.getElementById("sidebar")?.classList.remove("open");
    document.getElementById("sidebar-overlay")?.classList.remove("open");
    render();
  });

  async function boot() {
    document.title = `ABF · ${state.gym.gym_name || "All Body Fitness"}`;
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        state.me = data.user;
        state.caps = data.caps || {};
        state.gym = data.gym || {};
        const allowedIds = allowedNav().map((n) => n.id);
        const curId = (location.hash || "").replace(/^#\/?/, "");
        if (!allowedIds.includes(curId)) history.replaceState(null, "", "#/" + (allowedIds[0] || "dashboard"));
        mountShell();
        await render();
        return;
      }
      state.me = null;
      $("#modal-root") && ($("#modal-root").innerHTML = "");
      await showLogin();
    } catch (err) {
      $("#root").innerHTML = `<div class="auth-screen"><div class="auth-card"><div class="auth-gym">Connection problem</div><div class="auth-sub">Cannot reach the server</div><p class="muted" style="text-align:center">${esc(err.message || "Try again in a moment.")}</p></div></div>`;
    }
  }

  boot();
})();
