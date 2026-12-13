# Agentrail Follow-Up CRM: software team

This repo holds a simple customer follow-up tracker (a lightweight CRM) **and the AI software team that builds it**. The users are the go-to-market team at Agentrail, the fictional startup from [Agent-Trail-Experts](https://github.com/Darren-Gray-2001/Agent-Trail-Experts) that sells a control plane for AI agents. The app lets them add leads, log every call or email, get a "who to follow up with today" list, and see the pipeline by stage.

## Layout

| Path | What it is |
|---|---|
| `docs/` | Research, requirements (R1–R12), workflow, data model, architecture, QA report, security review, v2 backlog. Start at `docs/README.md` |
| `docs/team-roster.md` | Every agent, its job, model and skills |
| `.claude/agents/` | 12 subagents (below) |
| `.claude/skills/` | 16 skills, wired via each agent's `skills:` list |
| `knowledge/<agent-name>/` | Each agent's own notes and documents; the agent reads them first |
| `web/` | The app: React + Vite front end, Netlify Functions API, Netlify Blobs storage, tests |
| `netlify.toml` | Build and functions config for Netlify |
| `scripts/validate_team.py` | Checks that agents and skills are valid and wired correctly |

## The team

| Area | Agents |
|---|---|
| Coordination | `orchestrator` (Mara) |
| Product | `product-manager` (Nora), `workflow-designer` (Felix) |
| Design | `ux-designer` (Lia) |
| Engineering | `software-architect` (Tomas), `data-modeler` (Iman), `frontend-developer` (Kai), `backend-developer` (Zara) |
| Quality and safety | `qa-tester` (Rosa), `security-reviewer` (Viktor, read-only) |
| Operations | `devops-engineer` (Olu) |
| Team building | `agent-builder` (Iris), the meta agent that adds or fixes agents and skills |

Only the `orchestrator` calls other agents; the others return `HANDOFF → agent-name: request` lines.

## How to use it

- **A feedback round or new feature:** `@agent-orchestrator Users say the Today list should also show leads with no activity in 14 days. Have the team build it, test it, and push to main.`
- **One specialist:** `@agent-security-reviewer Review the import endpoint.`
- **Whole session as the orchestrator:** `claude --agent orchestrator`
- **Grow the team:** `@agent-agent-builder Add a data-analyst agent for pipeline reports`, then run `python3 scripts/validate_team.py`.

## Commands

```bash
cd web && npm install          # once
npm run dev                    # front end only (API calls need netlify dev or the local server)
npm test                       # API tests with an in-memory store
npm run build                  # production build into web/dist
CRM_MEMORY_STORE=1 node scripts/local-server.mjs 8899   # built site + real API handlers, in memory
node tests/ui-smoke.cjs http://localhost:8899           # Playwright browser test (needs the server above)
python3 scripts/validate_team.py                        # from the repo root
```

## Working rules (all agents)

1. Read your `knowledge/<agent-name>/` folder, then `docs/README.md` and the doc for your area.
2. Every change traces to a requirement (R-number) or a backlog item in `docs/09-version-2.md`.
3. Never commit secrets or real customer data. Demo data is fictional (`.example` emails, 555 numbers). Secrets live only in Netlify environment variables.
4. Every data endpoint goes through the `handler()` wrapper in `web/netlify/lib/http.mjs`, so the optional `APP_PASSWORD` protects it.
5. Before pushing, run `npm test`, `npm run build` and the UI smoke test; update `docs/07-qa-report.md`. Security-relevant changes get a pass from `security-reviewer`.
6. Keep it simple: a Netlify-deployable stack, no extra services without an architecture decision in `docs/06-architecture.md`.
7. After adding or editing agents or skills, update `docs/team-roster.md`, add `knowledge/<name>/README.md`, and run `python3 scripts/validate_team.py`.
