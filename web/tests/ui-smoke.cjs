// UI smoke test (QA). Needs Playwright with Chromium, and the local server running:
//   npm run build && node scripts/local-server.mjs 8899 &  then  node tests/ui-smoke.cjs http://localhost:8899 [screenshot-dir]
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const BASE = process.argv[2] || "http://localhost:8899";
const SHOTS = process.argv[3];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1360, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => d.accept());
  const shot = (n) => SHOTS && page.screenshot({ path: `${SHOTS}/${n}.png`, fullPage: true });
  const step = (s) => console.log("✓", s);

  await page.goto(`${BASE}/#/today`);
  await page.getByRole("button", { name: "Load demo data" }).click();
  await page.getByText(/follow-ups? to do today/).waitFor();
  const before = await page.getByRole("link", { name: /^Today/ }).textContent();
  step("R11 demo data loads; Today page shows follow-ups");
  assert.ok(await page.getByRole("heading", { name: /Overdue/ }).isVisible());
  assert.ok(await page.getByRole("heading", { name: /Due today/ }).isVisible());
  assert.ok(await page.getByRole("heading", { name: /Needs a next step/ }).isVisible());
  assert.ok(!(await page.getByText("Tessel SaaS").isVisible()), "won deals are not on Today");
  step("R4 Today groups: overdue, due today, needs a next step; closed deals excluded");
  await shot("1-today");

  await page.locator(".group-over .row").first().getByRole("button", { name: "Log & reschedule" }).click();
  await page.getByLabel("What happened? *").fill("Called about the security review");
  await page.getByRole("button", { name: "+1 week" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Log & reschedule" }).click();
  await page.getByText("Logged and rescheduled.").waitFor();
  const after = await page.getByRole("link", { name: /^Today/ }).textContent();
  assert.notEqual(before, after, "today counter drops after rescheduling");
  step("R5 log & reschedule from Today updates the counter");

  await page.getByRole("button", { name: "+ New lead" }).first().click();
  await page.getByLabel("Company *").fill("Acme Agents");
  await page.getByLabel("Contact name *").fill("Jo Lee");
  await page.getByLabel("Email").fill("jo@acme.example");
  await page.getByLabel("Deal value (USD)").fill("42000");
  await page.getByRole("button", { name: "Save lead" }).click();
  await page.getByText("Added Acme Agents.").waitFor();
  step("R1 create lead");

  await page.getByRole("link", { name: "Leads" }).click();
  await page.getByLabel("Search leads").fill("acme");
  assert.equal(await page.locator(".rows .row").count(), 1);
  await page.getByRole("link", { name: /Acme Agents/ }).click();
  await page.getByLabel("What happened? *").fill("Intro call");
  await page.getByLabel("Outcome").fill("Wants a demo next week");
  await page.getByRole("button", { name: "Log & reschedule" }).click();
  await page.getByText("Activity logged.").waitFor();
  assert.ok(await page.getByText("Wants a demo next week").isVisible());
  step("R7 search; R3 log activity on the lead page; timeline updates");
  await page.getByLabel("Stage").selectOption("Qualified");
  await page.getByText("Moved to Qualified.").waitFor();
  await page.getByRole("button", { name: "Edit" }).click();
  await page.getByLabel("Title").fill("Head of Platform");
  await page.getByRole("button", { name: "Save lead" }).click();
  await page.getByText("Head of Platform").first().waitFor();
  step("R2 edit lead and change stage");
  await shot("2-lead");

  await page.getByRole("link", { name: "Pipeline" }).click();
  await page.getByLabel("Move Acme Agents to stage").selectOption("Won");
  await page.getByText("Acme Agents → Won").waitFor();
  assert.ok(await page.locator(".col-won").getByRole("link", { name: "Acme Agents" }).isVisible());
  step("R6 pipeline board; move a deal to Won");
  await shot("3-pipeline");

  await page.getByRole("link", { name: "Leads" }).click();
  await page.getByRole("button", { name: "Import CSV" }).click();
  await page.getByLabel("CSV text").fill('company,contact,stage,deal_value_usd,next_step_date,notes\n"Zeta, Inc",Ari,Proposal,"$12,000",2026-12-30,"Met at ""AI Eng"" summit"\n,NoCompany,New,1,,');
  await page.getByText("Ready to import 2 rows").waitFor();
  await page.getByRole("button", { name: "Import", exact: true }).click();
  await page.getByText(/Imported 1 leads, skipped 1/).waitFor();
  await page.getByLabel("Search leads").fill("zeta");
  assert.ok(await page.getByText("Zeta, Inc").isVisible());
  step("R8 import CSV with quoted fields; bad row skipped and reported");

  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export CSV" }).click()]);
  const csv = require("node:fs").readFileSync(await download.path(), "utf8");
  assert.ok(csv.startsWith("company,contact,"));
  assert.ok(csv.includes('"Zeta, Inc"'));
  step("R9 export CSV");

  await page.getByRole("link", { name: "Resources" }).first().click();
  await page.getByRole("link", { name: "Netlify Blobs (storage)" }).waitFor();
  step("R10 Resources page");

  await page.goto(`${BASE}/#/pipeline`);
  await page.locator(".board").waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "pipeline board scrolls inside itself, not the page");
  step("Layout: pipeline board does not widen the page");

  const phone = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await phone.goto(`${BASE}/#/today`);
  await phone.getByText(/to do today|caught up/).waitFor();
  const overflow = await phone.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  assert.ok(!overflow, "no horizontal scrolling at 390px");
  if (SHOTS) await phone.screenshot({ path: `${SHOTS}/4-phone.png` });
  step("Mobile: Today page fits a 390px screen");

  assert.deepEqual(errors, [], "no browser errors");
  console.log("UI smoke test passed.");
  await browser.close();
})().catch((e) => { console.error("✗", e.message); process.exit(1); });
