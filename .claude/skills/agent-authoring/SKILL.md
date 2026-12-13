---
name: agent-authoring
description: "Create or improve agents and skills for this software team."
---

# Agent authoring
- Agents in `.claude/agents/<name>.md` with name, description, model, tools, skills; a first name, voice and working style; read `knowledge/<name>/` first.
- Skills in `.claude/skills/<name>/SKILL.md` with name and description; short numbered methods.
- Docs: https://code.claude.com/docs/en/sub-agents and https://code.claude.com/docs/en/skills
- Update `docs/team-roster.md`, add `knowledge/<name>/README.md`, run `python3 scripts/validate_team.py`.
