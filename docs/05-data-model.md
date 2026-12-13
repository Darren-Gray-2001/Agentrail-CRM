# 05 Data model

Designed by the **data modeler** (Iman). Stored in Netlify Blobs, store `crm`, one JSON document per lead under key `leads/<id>` (lead + its activities), so one lead's edits never overwrite another's.

## Lead
| Field | Type | Rules |
|---|---|---|
| id | string | random UUID, server-assigned |
| company | string | required, 1–120 chars |
| contactName | string | required, 1–120 |
| title | string | ≤ 120 |
| email | string | empty or a valid email, ≤ 200 |
| phone | string | ≤ 40 |
| source | enum | Inbound, Free tier, Open-source, Event, Referral, Outbound, Partner, Other |
| stage | enum | New, Contacted, Qualified, Demo, Proposal, Negotiation, Won, Lost |
| value | number | USD, 0 – 100,000,000 |
| owner | string | ≤ 80 (free text in v1) |
| nextFollowUp | string \| null | `YYYY-MM-DD`; null for Won/Lost |
| lastTouch | string \| null | ISO timestamp of latest activity |
| notes | string | ≤ 5,000 |
| createdAt, updatedAt | string | ISO timestamps, server-set |
| activities | Activity[] | newest first, ≤ 500 per lead |

## Activity
| Field | Type | Rules |
|---|---|---|
| id | string | UUID |
| type | enum | Call, Email, Meeting, Note |
| summary | string | required, 1–500 |
| outcome | string | ≤ 500 |
| at | string | ISO timestamp, default now |

## Why this shape
- Small team (< a few thousand leads): listing all lead documents is fast enough, and the Today/Pipeline views are computed from the list.
- When the team outgrows it, move to a database (Netlify DB / Postgres) — see 09-version-2.md.
