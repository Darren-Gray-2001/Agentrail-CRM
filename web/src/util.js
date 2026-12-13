import { STAGES, SOURCES } from "./shared/constants.js";

// Dates are compared as local calendar days (YYYY-MM-DD).
export const toDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const today = () => toDay(new Date());
export const addDays = (n, from = today()) => {
  const [y, m, d] = from.split("-").map(Number);
  return toDay(new Date(y, m - 1, d + n));
};
export const daysBetween = (a, b) => {
  const p = (s) => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((p(b) - p(a)) / 86_400_000);
};
export function relDay(day) {
  if (!day) return "—";
  const n = daysBetween(today(), day);
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  if (n === -1) return "Yesterday";
  return n < 0 ? `${-n} days overdue` : `in ${n} days`;
}
export const fmtDate = (day) => (day ? new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "—");
export const fmtWhen = (iso) => (iso ? new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "never");
export const money = (n) => (Number(n) || 0).toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 });

// ---- CSV ----
export function parseCsv(text) {
  const rows = [];
  let row = [], field = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') q = false;
      else field += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim() !== ""));
}

const HEADER_MAP = {
  company: "company", contact: "contactName", contactname: "contactName", contact_name: "contactName", name: "contactName",
  title: "title", email: "email", phone: "phone", source: "source", stage: "stage",
  deal_value_usd: "value", value: "value", deal_value: "value", owner: "owner",
  next_step_date: "nextFollowUp", nextfollowup: "nextFollowUp", next_follow_up: "nextFollowUp", next_step: "nextStep", notes: "notes",
};
const pick = (list, v, fallback) => list.find((x) => x.toLowerCase() === String(v || "").trim().toLowerCase()) || fallback;

// CSV text → lead objects the API accepts, plus the headers we didn't recognise.
export function csvToLeads(text) {
  const [header = [], ...body] = parseCsv(text.replace(/^﻿/, ""));
  const keys = header.map((h) => HEADER_MAP[h.trim().toLowerCase().replace(/\s+/g, "_")] || null);
  const ignored = header.filter((_, i) => !keys[i]);
  const leads = body.map((cells) => {
    const o = {};
    keys.forEach((k, i) => { if (k) o[k] = (cells[i] ?? "").trim(); });
    const notes = [o.nextStep && `Next step: ${o.nextStep}`, o.notes].filter(Boolean).join("\n");
    return {
      company: o.company || "", contactName: o.contactName || "", title: o.title || "", email: o.email || "", phone: o.phone || "",
      source: pick(SOURCES, o.source, "Other"), stage: pick(STAGES, o.stage, "New"),
      value: Number(String(o.value || "0").replace(/[$,\s]/g, "")) || 0, owner: o.owner || "",
      nextFollowUp: /^\d{4}-\d{2}-\d{2}$/.test(o.nextFollowUp || "") ? o.nextFollowUp : null, notes,
    };
  });
  return { leads, ignored };
}

// Escape for CSV and stop spreadsheet formula injection (=, +, -, @ at the start of a cell).
const cell = (v) => {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export function leadsToCsv(leads) {
  const cols = [["company", "company"], ["contact", "contactName"], ["title", "title"], ["email", "email"], ["phone", "phone"], ["source", "source"], ["stage", "stage"], ["deal_value_usd", "value"], ["owner", "owner"], ["last_touch", "lastTouch"], ["next_step_date", "nextFollowUp"], ["notes", "notes"]];
  return [cols.map((c) => c[0]).join(","), ...leads.map((l) => cols.map(([, k]) => cell(l[k])).join(","))].join("\n") + "\n";
}
