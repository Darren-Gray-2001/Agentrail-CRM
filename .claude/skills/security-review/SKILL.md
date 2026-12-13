---
name: security-review
description: "Review the app for exposed secrets, auth gaps, injection, and personal-data handling."
---

# Security review
- Secrets: none in the repo or browser bundle (`grep` the `dist/` output).
- Auth: every API route enforces `APP_PASSWORD` when set; constant-time compare; no password in URLs or logs.
- Input: server-side validation and size limits; no HTML injection (React escapes; no `dangerouslySetInnerHTML`).
- CSV formula injection on export.
- Personal data: fictional demo data only in the repo; note retention and deletion.
- Output: findings with severity and status in `docs/08-security-review.md`.
