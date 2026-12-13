# QA report: version 1 (Rosa, QA tester)

**Date:** December 13, 2026 · **Build:** v1, the first commit on `main`

## What was tested and how

| Layer | Tool | Command | Result |
|---|---|---|---|
| API (Netlify Functions with an in-memory store) | Node test runner | `cd web && npm test` | **9 passed, 0 failed** |
| Production build | Vite | `cd web && npm run build` | **OK** |
| Whole app in a real browser | Playwright (Chromium) | `npm run build`, then `CRM_MEMORY_STORE=1 node scripts/local-server.mjs 8899` and `node tests/ui-smoke.cjs` | **All 12 steps passed**, with no browser console errors |
| Agent team wiring | Python | `python3 scripts/validate_team.py` | **12 agents, 16 skills, 0 errors, 0 warnings** |

`scripts/local-server.mjs` serves the built site and sends `/api/*` to the real function handlers, so the browser test exercises the same code that runs on Netlify. The only difference is that the store is in memory instead of Netlify Blobs.

## Requirement coverage

| Req | What was checked | API test | UI test |
|---|---|---|---|
| R1 Add a lead | Defaults and server fields; validation rejects a bad email or a negative value with a readable message | ✓ | ✓ |
| R2 Edit / delete | Update, delete, 404 for unknown ids, stage change from the lead page | ✓ | ✓ |
| R3 Log an activity | Activity saved newest first; last touch updates; delete an activity | ✓ | ✓ |
| R4 Today list | Overdue, due today and "needs a next step" groups; Won/Lost leads excluded | n/a | ✓ |
| R5 Log & reschedule | The quick action on Today logs a touch, moves the date, and lowers the counter | ✓ | ✓ |
| R6 Pipeline board | Leads grouped by stage with totals; moving a deal to Won clears its follow-up date (workflow rule 4) | ✓ | ✓ |
| R7 Search / filter / sort | Search by company or contact | n/a | ✓ |
| R8 CSV import | Quoted fields with commas; a bad row is skipped and reported | ✓ | ✓ |
| R9 CSV export | Header row; quoted fields round-trip | n/a | ✓ |
| R10 Resources page | Page renders with library, repo and guide links | n/a | ✓ |
| R11 Demo data | Loads only into an empty CRM (409 otherwise) | ✓ | ✓ |
| R12 Optional password | Every endpoint returns 401 without the right `x-app-password`; health stays open | ✓ | manual |
| Non-functional | 390 px phone: no sideways scrolling; the desktop pipeline board scrolls inside itself; wrong method returns 405 | ✓ | ✓ |

## Bugs found and fixed during QA

1. The test script `node --test tests/` did not find the files on Node 22. Changed it to `node --test tests/*.test.mjs`.
2. The test helper sent a body with GET requests, which fails. Fixed in the helper.
3. **The Pipeline board made the whole page scroll sideways on desktop.** The eight stage columns are wider than the screen; the board itself scrolled, but Chromium still counted its width against the page. Fixed with `contain: paint` on `.board`, and added a UI check so it cannot come back.

## Not tested in v1 (manual checks after deploy)

- **Netlify Blobs persistence.** Tests use the in-memory store. After the first deploy: add a lead, reload, and confirm it is still there.
- **Password flow on the live site.** If you set `APP_PASSWORD`, open the site in a private window and confirm it asks for the password.
- **Browsers other than Chromium** (Safari, Firefox). Spot-check by hand.
- **Load.** v1 targets one small team (up to about 5,000 leads); every list call reads every lead.
