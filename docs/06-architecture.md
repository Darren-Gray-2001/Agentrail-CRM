# 06 Architecture

Chosen by the **software architect** (Tomas); built by the **front-end** (Kai) and **back-end** (Zara) developers; deployed by **DevOps** (Olu).

## Stack (simple, deploys on Netlify with no extra services)
| Layer | Choice | Why |
|---|---|---|
| Front end | React 19 + Vite, hash routing, plain CSS | Small, fast, no server rendering needed |
| API | Netlify Functions (Node 22, ES modules) | Same repo, same deploy, secrets stay server-side |
| Data | Netlify Blobs (`@netlify/blobs`), strong consistency | Built into Netlify; nothing to provision |
| Validation | Zod on the server | One source of truth for field rules |
| Tests | Node test runner against the functions with an in-memory store; Playwright smoke test of the UI | Runs offline in CI or locally |

## API
| Method & path | Does |
|---|---|
| `GET /api/leads` | List leads (without activities, plus `activityCount`) |
| `POST /api/leads` | Create lead |
| `GET /api/leads/:id` | One lead with activities |
| `PUT /api/leads/:id` | Update lead fields |
| `DELETE /api/leads/:id` | Delete lead |
| `POST /api/leads/:id/activities` | Log activity (optionally `nextFollowUp`) |
| `DELETE /api/leads/:id/activities/:activityId` | Remove an activity |
| `POST /api/import` | Import CSV rows (already parsed to objects in the browser) |
| `POST /api/demo` | Load demo data (only when the store is empty) |
| `GET /api/health` | Status, whether a password is required |

All write and read endpoints require the `x-app-password` header when `APP_PASSWORD` is set. Errors are JSON `{ error }` with the right status code.

## Deployment
`netlify.toml` at the repo root: base `web`, `npm run build`, publish `dist`, functions in `web/netlify/functions`. Optional env var: `APP_PASSWORD`. Push to main → Netlify redeploys.
