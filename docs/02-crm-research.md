# 02 CRM research

## What small sales teams need from a CRM (common practice)
- **One record per lead/deal** with owner, stage, value and contact details.
- **An activity timeline** (calls, emails, meetings, notes) so context survives hand-offs.
- **A next step with a date on every open deal** — the core habit most sales methodologies teach; a deal without a next step is at risk.
- **A daily task view**: due today and overdue.
- **A pipeline by stage** with counts and value, for forecasting.
- **Fast data entry**: if logging a call takes more than a few seconds, people stop logging.

## Options considered
| Option | Pros | Cons | Verdict |
|---|---|---|---|
| Keep the spreadsheet | Free, familiar | The problems in 01 | No |
| Off-the-shelf CRM (HubSpot, Pipedrive, Salesforce, Attio…) | Mature, integrations | Per-seat cost, setup time, more than the team needs now; the class assignment is to build software | Revisit when the team passes ~10 sellers |
| **Build a small web app** | Exactly the workflow above, free to host on Netlify, owned by the team | Must be maintained; no email sync in v1 | **Chosen for v1** |

## Hosting and data
- Netlify hosts the site and serverless functions; **Netlify Blobs** (Netlify's built-in key-value store) keeps the data with no separate database to set up.
- Data is business contact information (names, work emails, phone numbers): keep the app behind a password, and don't put real customer data in the public repository.

Sources: Netlify Blobs documentation (docs.netlify.com/build/data-and-storage/netlify-blobs, `@netlify/blobs` README, v11, accessed Dec 2026). CRM practices above are general sales-operations practice, not cited statistics.
