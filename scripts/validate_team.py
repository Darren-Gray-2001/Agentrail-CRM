#!/usr/bin/env python3
"""Check that every agent and skill is valid and wired correctly. Run: python3 scripts/validate_team.py"""
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AGENTS = os.path.join(ROOT, ".claude", "agents")
SKILLS = os.path.join(ROOT, ".claude", "skills")
MODELS = {"opus", "sonnet", "haiku", "inherit"}
errors, warnings = [], []

def frontmatter(path):
    text = open(path, encoding="utf-8").read()
    m = re.match(r"^---\n(.*?)\n---\n(.*)$", text, re.S)
    if not m:
        errors.append(f"{path}: missing YAML frontmatter"); return {}, ""
    data, key = {}, None
    for line in m.group(1).splitlines():
        if re.match(r"^\s+-\s+", line) and key:
            data.setdefault(key, []).append(line.split("-", 1)[1].strip())
        elif ":" in line:
            key, val = line.split(":", 1)
            key, val = key.strip(), val.strip().strip('"')
            data[key] = val if val else []
    return data, m.group(2)

skills = {}
for name in sorted(os.listdir(SKILLS)):
    p = os.path.join(SKILLS, name, "SKILL.md")
    if not os.path.isfile(p):
        errors.append(f"skill {name}: no SKILL.md"); continue
    d, body = frontmatter(p)
    if d.get("name") != name: errors.append(f"skill {name}: frontmatter name is {d.get('name')!r}")
    if not d.get("description"): errors.append(f"skill {name}: no description")
    if len(body.strip()) < 100: warnings.append(f"skill {name}: body is very short")
    skills[name] = 0

agents = []
for f in sorted(os.listdir(AGENTS)):
    if not f.endswith(".md"): continue
    p = os.path.join(AGENTS, f)
    d, body = frontmatter(p)
    name = d.get("name")
    agents.append(name)
    if name != f[:-3]: errors.append(f"agent {f}: name {name!r} doesn't match file name")
    if not re.fullmatch(r"[a-z0-9-]+", name or ""): errors.append(f"agent {f}: name must be kebab-case")
    if not d.get("description"): errors.append(f"agent {name}: no description")
    if d.get("model") not in MODELS: errors.append(f"agent {name}: model {d.get('model')!r} not in {sorted(MODELS)}")
    if not re.search(r"Your name is \*\*.+?\*\*", body): errors.append(f"agent {name}: no 'Your name is **…**' persona line")
    for s in d.get("skills", []) or []:
        if s not in skills: errors.append(f"agent {name}: unknown skill {s!r}")
        else: skills[s] += 1
    if not os.path.isfile(os.path.join(ROOT, "knowledge", name or "", "README.md")):
        errors.append(f"agent {name}: missing knowledge/{name}/README.md")

for s, n in skills.items():
    if n == 0: warnings.append(f"skill {s}: not used by any agent")
roster = open(os.path.join(ROOT, "docs", "team-roster.md"), encoding="utf-8").read()
brains = roster
for a in agents:
    if f"`{a}`" not in roster: errors.append(f"agent {a}: not listed in docs/team-roster.md")
    if f"`{a}`" not in brains: errors.append(f"agent {a}: missing from the personalities table")
for must in ("orchestrator", "agent-builder", "product-manager", "qa-tester", "security-reviewer"):
    if must not in agents: errors.append(f"required agent {must} is missing")

for w in warnings: print("warning:", w)
for e in errors: print("ERROR:", e)
print(f"{len(agents)} agents, {len(skills)} skills, {len(errors)} errors, {len(warnings)} warnings")
sys.exit(1 if errors else 0)
