# Security and privacy review: version 1 (Viktor, security reviewer)

**Date:** December 13, 2026 · **Verdict:** OK to deploy for fictional or demo data. **Set `APP_PASSWORD` before you put real customer data in it** (see finding 1).

## Checks

| # | Check | How | Result |
|---|---|---|---|
| 1 | No API keys, tokens or passwords in the repo or the built site | Searched the source and `web/dist` for `sk-ant-`, `ghp_`, private-key headers, `api_key=` and hard-coded passwords | **None found.** The app needs no API key at all. Netlify Blobs is configured by Netlify automatically. |
| 2 | No real customer data | Read `docs/sample-pipeline.csv` and `web/src/shared/demo.js` | All companies, people, emails and phone numbers are fictional (`.example` domains, 555 numbers) |
| 3 | Every data endpoint checks the password when it is set | Read each file in `web/netlify/functions/`; API test "R12" | All data routes go through the shared `handler()` wrapper, which checks auth first. `/api/health` is open on purpose and only reveals `ok` and whether a password is required. |
| 4 | Password compare cannot leak timing | `web/netlify/lib/http.mjs` | SHA-256 both values, then `crypto.timingSafeEqual` |
| 5 | Input validation | `web/netlify/lib/schema.mjs` | Zod schemas with length limits on every field; unknown fields dropped; ids must be UUIDs, which blocks path tricks in blob keys |
| 6 | Size limits | `http.mjs`, `leads.mjs`, `import.mjs` | Body ≤ 1 MB; ≤ 1,000 rows per import; ≤ 500 activities per lead; ≤ 5,000 leads |
| 7 | Cross-site scripting | Searched for `dangerouslySetInnerHTML`, `eval` and `new Function` | None. React escapes all text. External links use `rel="noopener noreferrer"`. |
| 8 | CSV formula injection (export opened in Excel or Sheets) | `leadsToCsv` in `web/src/util.js` | Cells starting with `=`, `+`, `-`, `@`, tab or CR get a leading `'` |
| 9 | Error messages | `handler()` wrapper | Validation errors return a readable 400; other errors return a generic 500 (details only in the function log) |
| 10 | Caching of private data | `netlify.toml`, `json()` | `/api/*` is served with `cache-control: no-store` |
| 11 | Password storage in the browser | `web/src/api.js` | `sessionStorage` only, so it is cleared when the tab closes; never in the URL |

## Findings

1. **Medium: without `APP_PASSWORD`, anyone with the link can read and change the data.** This is fine for a class demo with fictional data. For real use, set `APP_PASSWORD` in Netlify (Project configuration → Environment variables) and share it only with the team.
2. **Low: one shared password, no user accounts.** No audit of who changed what. Planned for v2 (Netlify Identity or another auth provider).
3. **Low: no rate limiting on password attempts.** Use a long random password. Rate limiting is planned for v2.
4. **Info: the data lives in Netlify Blobs for this site.** Deleting the Netlify project deletes the data. Use **Export CSV** for backups.

## Privacy

A CRM holds personal data (names, emails, phone numbers). Collect only what the team needs, keep notes factual, and delete leads on request. Real use in the EU or California brings GDPR/CCPA duties. This review is general information, not legal advice.
