# What is left for version 2 (Nora, product manager)

Version 1 does the core job: add leads, log every call or email, see who to follow up with today, and see the pipeline by stage. These items came out of the requirements' "out of scope" list, QA and the security review. They are ordered by value to a small sales team.

| Priority | Item | Why | Owner(s) |
|---|---|---|---|
| 1 | **User accounts and roles** (Netlify Identity or similar) instead of one shared password | Know who changed what; remove a teammate's access | security-reviewer, backend-developer |
| 2 | **Daily reminder email** ("you have 4 follow-ups today") | Follow-ups slip when nobody opens the app | backend-developer (Netlify scheduled function plus an email API) |
| 3 | **Email and calendar logging** (BCC address or Gmail/Outlook sync) | Logging by hand is the biggest friction | software-architect, backend-developer |
| 4 | **Drag and drop on the pipeline board** | Faster than the stage dropdown on desktop | frontend-developer, ux-designer |
| 5 | **Reports**: win rate, time in stage, activities per week, forecast by close month | The founders asked "are we on track this quarter?" | workflow-designer, data-modeler |
| 6 | **Companies with several contacts** (split the lead into company plus contacts) | Enterprise deals have a buyer, a CISO and procurement | data-modeler |
| 7 | **Rate limiting and an audit log** | Security findings 2 and 3 | security-reviewer |
| 8 | **A real database** (Netlify DB / Postgres) when there are more than a few thousand leads | v1 reads every lead on each list call | software-architect, devops-engineer |
| 9 | Attachments (proposals, contracts) | Keep files with the deal | backend-developer |
| 10 | Duplicate detection on import; undo for delete | Data quality | frontend-developer |

## How to run the next round

Open Claude Code in this repo and give the orchestrator the feedback, for example:

```
@agent-orchestrator Here is feedback from using v1: <paste notes>. Have the product manager turn it into v2 requirements, then have the team build the top 3, run QA and a security review, and push to main.
```
