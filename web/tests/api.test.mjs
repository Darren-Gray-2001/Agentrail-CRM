// API tests: call the Netlify Function handlers directly with an in-memory store (no network).
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";

process.env.CRM_MEMORY_STORE = "1";
const { resetMemoryStore } = await import("../netlify/lib/store.mjs");
const leads = (await import("../netlify/functions/leads.mjs")).default;
const lead = (await import("../netlify/functions/lead.mjs")).default;
const activities = (await import("../netlify/functions/activities.mjs")).default;
const importFn = (await import("../netlify/functions/import.mjs")).default;
const demo = (await import("../netlify/functions/demo.mjs")).default;
const health = (await import("../netlify/functions/health.mjs")).default;

const call = async (fn, method, body, params = {}, headers = {}) => {
  const res = await fn(new Request("http://x/api", { method, headers: { "content-type": "application/json", ...headers }, body: body === undefined || method === "GET" ? undefined : JSON.stringify(body) }), { params });
  return { status: res.status, body: await res.json() };
};
const valid = { company: "Acme AI", contactName: "Jo Lee", email: "jo@acme.example", stage: "New", value: 25000, nextFollowUp: "2026-12-20" };

beforeEach(() => {
  resetMemoryStore();
  delete process.env.APP_PASSWORD;
});

test("R1: create a lead with defaults and server fields", async () => {
  const r = await call(leads, "POST", valid);
  assert.equal(r.status, 201);
  assert.match(r.body.lead.id, /^[0-9a-f-]{36}$/);
  assert.equal(r.body.lead.source, "Other");
  assert.deepEqual(r.body.lead.activities, []);
  const list = await call(leads, "GET");
  assert.equal(list.body.leads.length, 1);
  assert.equal(list.body.leads[0].activityCount, 0);
  assert.equal(list.body.leads[0].activities, undefined, "list omits timelines");
});

test("R1: validation rejects bad input with a readable message", async () => {
  for (const bad of [{ ...valid, company: "" }, { ...valid, email: "nope" }, { ...valid, value: -5 }, { ...valid, stage: "Maybe" }, { ...valid, nextFollowUp: "12/20/2026" }]) {
    const r = await call(leads, "POST", bad);
    assert.equal(r.status, 400, JSON.stringify(bad));
    assert.ok(r.body.error.length > 3);
  }
  assert.equal((await call(leads, "POST", undefined)).status, 400);
});

test("R2: update and delete a lead; 404 for unknown ids", async () => {
  const { id } = (await call(leads, "POST", valid)).body.lead;
  const u = await call(lead, "PUT", { stage: "Qualified", value: 40000 }, { id });
  assert.equal(u.status, 200);
  assert.equal(u.body.lead.stage, "Qualified");
  assert.equal(u.body.lead.company, "Acme AI");
  assert.equal((await call(lead, "PUT", { id: "hack", createdAt: "x" }, { id })).body.lead.id, id, "id can't be changed");
  assert.equal((await call(lead, "DELETE", undefined, { id })).status, 200);
  assert.equal((await call(lead, "GET", undefined, { id })).status, 404);
  assert.equal((await call(lead, "GET", undefined, { id: "../../etc" })).status, 404);
});

test("Workflow rule 4: Won/Lost clears the follow-up date", async () => {
  const { id } = (await call(leads, "POST", valid)).body.lead;
  const r = await call(lead, "PUT", { stage: "Won" }, { id });
  assert.equal(r.body.lead.nextFollowUp, null);
  const created = await call(leads, "POST", { ...valid, stage: "Lost" });
  assert.equal(created.body.lead.nextFollowUp, null);
});

test("R3/R5: log an activity, update last touch, reschedule, newest first; delete it", async () => {
  const { id } = (await call(leads, "POST", valid)).body.lead;
  await call(activities, "POST", { type: "Call", summary: "First call", at: "2026-12-01T10:00:00Z" }, { id });
  const r = await call(activities, "POST", { type: "Email", summary: "Sent pricing", outcome: "Opened", nextFollowUp: "2026-12-24" }, { id });
  assert.equal(r.status, 201);
  assert.equal(r.body.lead.activities[0].summary, "Sent pricing");
  assert.equal(r.body.lead.lastTouch, r.body.lead.activities[0].at);
  assert.equal(r.body.lead.nextFollowUp, "2026-12-24");
  assert.equal((await call(activities, "POST", { type: "Call", summary: "" }, { id })).status, 400);
  assert.equal((await call(activities, "POST", { type: "Fax", summary: "x" }, { id })).status, 400);
  const del = await call(activities, "DELETE", undefined, { id, activityId: r.body.activity.id });
  assert.equal(del.body.lead.activities.length, 1);
  assert.equal(del.body.lead.lastTouch, "2026-12-01T10:00:00.000Z");
});

test("R8: import creates leads, adds a note activity, and reports skipped rows", async () => {
  const r = await call(importFn, "POST", { rows: [{ ...valid, notes: "From the sheet" }, { company: "", contactName: "x" }, { company: "B Co", contactName: "Bo", stage: "Proposal", value: "52000" }] });
  assert.equal(r.status, 200);
  assert.equal(r.body.created, 2);
  assert.equal(r.body.skipped.length, 1);
  assert.equal(r.body.skipped[0].row, 2);
  const list = (await call(leads, "GET")).body.leads;
  assert.equal(list.find((l) => l.company === "Acme AI").activityCount, 1);
  assert.equal(list.find((l) => l.company === "B Co").value, 52000);
  assert.equal((await call(importFn, "POST", { rows: [] })).status, 400);
});

test("R11: demo data loads only into an empty CRM", async () => {
  const r = await call(demo, "POST");
  assert.equal(r.status, 201);
  const list = (await call(leads, "GET")).body.leads;
  assert.equal(list.length, r.body.created);
  assert.ok(list.some((l) => l.stage === "Won" && l.nextFollowUp === null));
  assert.equal((await call(demo, "POST")).status, 409);
});

test("R12: APP_PASSWORD protects every endpoint", async () => {
  process.env.APP_PASSWORD = "s3cret";
  for (const [fn, method] of [[leads, "GET"], [leads, "POST"], [lead, "GET"], [activities, "POST"], [importFn, "POST"], [demo, "POST"]]) {
    assert.equal((await call(fn, method, {}, { id: "x" })).status, 401);
  }
  assert.equal((await call(leads, "GET", undefined, {}, { "x-app-password": "wrong" })).status, 401);
  assert.equal((await call(leads, "GET", undefined, {}, { "x-app-password": "s3cret" })).status, 200);
  const h = await call(health, "GET");
  assert.deepEqual(h.body, { ok: true, passwordRequired: true });
});

test("Wrong method → 405", async () => {
  assert.equal((await call(leads, "PATCH", {})).status, 405);
});
