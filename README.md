# Agentrail Follow-Up CRM

A simple customer follow-up tracker, built by a team of AI software agents in Claude Code (step 12 of the [Experts21 guide](https://experts21.netlify.app/guide/)).

- **Add leads** with contact, stage, deal value, owner and next follow-up date
- **Log every call, email, meeting or note**; each one updates "last touch" and can reschedule the follow-up
- **Today:** who is overdue, who is due today, and who has no next step, with a one-click "Log & reschedule"
- **Pipeline:** every open deal by stage with totals; move deals between stages
- Search, filter and sort; **CSV import and export**; demo data; Resources page; works on a phone; dark mode
- Optional team password (`APP_PASSWORD`)

The users are the go-to-market team of Agentrail, the fictional AI-agent software startup from [Agent-Trail-Experts](https://github.com/Darren-Gray-2001/Agent-Trail-Experts). All demo data is fictional.

## Stack

React 19 + Vite · Netlify Functions (`/api/*`) · Netlify Blobs for storage (no database or API key to set up) · Zod validation · Node test runner + Playwright.

## Deploy to Netlify

1. In Netlify: **Add new project → Import an existing project → GitHub** and pick this repo, or link it to an existing project under **Project configuration → Build & deploy → Link repository**.
2. Netlify reads `netlify.toml`; nothing to change (base `web`, build `npm run build`, publish `dist`, functions `netlify/functions`).
3. Optional but recommended for real data: add the environment variable **`APP_PASSWORD`** (Project configuration → Environment variables), then redeploy.
4. Deploy. Open the site and click **Load demo data**, or **+ New lead**.

No API keys are needed. Netlify Blobs is set up automatically for the project.

## Run locally

```bash
cd web
npm install
npm test
npm run build
CRM_MEMORY_STORE=1 node scripts/local-server.mjs 8899
```

Then open http://localhost:8899. The local server keeps data in memory. `npx netlify dev` also works and uses local Blobs.

## The AI team

12 Claude Code agents in `.claude/agents` with 16 skills in `.claude/skills`: an orchestrator; product manager, workflow designer and UX designer; architect, data modeler, front-end and back-end developers; QA tester, security reviewer and DevOps; and an agent builder (the meta agent). See [CLAUDE.md](CLAUDE.md) and [docs/team-roster.md](docs/team-roster.md).

Run a feedback round:

```
@agent-orchestrator Here is feedback on v1: ... Build it, test it, and push to main.
```

## Docs

[Research and requirements](docs/README.md) · [QA report](docs/07-qa-report.md) · [Security review](docs/08-security-review.md) · [Version 2 backlog](docs/09-version-2.md)
