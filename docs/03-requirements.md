# 03 Version 1 requirements

Written by the **product manager** (Nora). Scope is deliberately small: ship in one round, learn, then improve.

## Users
- **Seller** (founder, AE, SE): adds leads, logs activity, keeps next follow-up dates current.
- **Lead of sales** (the CEO): reviews today's list and the pipeline.
Everyone has the same permissions in v1; access is protected by one shared password.

## User stories and acceptance criteria
| # | Story | Acceptance criteria |
|---|---|---|
| R1 | As a seller I can **add a lead** | Form with company (required), contact name (required), title, email (validated), phone, source, stage (default New), deal value (≥ 0), owner, next follow-up date, notes. Saves in < 2 s and appears in the list. |
| R2 | As a seller I can **edit or delete a lead** | All R1 fields editable; delete asks for confirmation. |
| R3 | As a seller I can **log an activity** (call, email, meeting, note) | Type, short summary (required), optional outcome, date/time (default now). Logging updates the lead's "last touch". Optionally set the next follow-up date in the same form. Timeline shows newest first. |
| R4 | As a seller I see **who to follow up with today** | "Today" page lists open leads with next follow-up date **≤ today**, grouped Overdue / Due today, then Upcoming (next 7 days); open leads with **no** follow-up date are flagged "Needs a next step". Won/Lost are excluded. |
| R5 | As a seller I can **finish a follow-up quickly** | From the Today list: "Log & reschedule" opens the activity form with quick picks (+1 day, +3 days, +1 week, +2 weeks). |
| R6 | As the lead of sales I see the **pipeline by stage** | Board with a column per stage, count and total value per column, total open pipeline. Stage can be changed from the board. |
| R7 | As a seller I can **find a lead** | Leads page: search by company/contact/email; filter by stage and owner; sort by next follow-up, value or last touch. |
| R8 | As the team we can **import the spreadsheet** | Upload or paste a CSV with the columns in `sample-pipeline.csv`; preview count; import creates leads (and a note activity from the notes column). |
| R9 | As the team we can **export** | Download all leads as CSV. |
| R10 | **Resources** page | Lists every link the project relies on: library docs, GitHub repository, the step-by-step guide. Linked from the header or footer. |
| R11 | **Demo data** | When the store is empty, a "Load demo data" button loads the fictional sample pipeline so graders can try the app. |
| R12 | **Private by default** | If `APP_PASSWORD` is set in Netlify, every API call requires it; the UI asks once per browser session. |

## Non-functional
- Works on phone and desktop; keyboard accessible; readable contrast.
- No API keys or passwords in the browser bundle or repository.
- Data persists across deploys (Netlify Blobs, site-wide store).

## Out of scope for v1 (see 09-version-2.md)
Email/calendar sync, multiple user accounts and roles, reminders by email, reporting over time, attachments.
