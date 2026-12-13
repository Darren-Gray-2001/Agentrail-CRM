# 04 Workflow: stages and follow-up rules

Designed by the **workflow designer** (Felix), matched to the expert team's sales process (Agent-Trail-Experts `docs/05-go-to-market.md`).

## Stages
| Stage | Meaning | Exit when | Default follow-up if none set |
|---|---|---|---|
| New | Lead exists, no conversation yet | First touch made | +1 day |
| Contacted | Reached out, waiting or talking | Pain and fit confirmed | +3 days |
| Qualified | Fit confirmed (MEDDPICC basics) | Demo/technical validation scheduled | +3 days |
| Demo | Demo or pilot in progress | Proposal sent | +2 days |
| Proposal | Pricing/proposal sent | Negotiation starts | +3 days |
| Negotiation | Terms, security review, legal | Signed or lost | +2 days |
| Won | Signed | — | none (closed) |
| Lost | Closed lost; keep reason in a note | — | none (closed) |

## Rules
1. Every **open** lead (not Won/Lost) should have a next follow-up date. Leads without one show as "Needs a next step".
2. **Overdue** = next follow-up date before today (in the user's local time zone).
3. Logging an activity sets *last touch* to the activity time.
4. Moving a lead to Won or Lost clears its next follow-up date.
5. When stage changes and no follow-up date is set, the app suggests the default above (it doesn't set it silently).
