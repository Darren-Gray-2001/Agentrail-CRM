---
name: netlify-deployment
description: "Configure netlify.toml, environment variables and deploys; write deploy steps."
---

# Netlify deployment
- `netlify.toml` at repo root: build base, command, publish dir, functions dir, Node version, no-store headers on `/api/*`.
- Environment variables documented in the README (never committed).
- Verify `npm run build` and tests pass before pushing to main.
- README: step-by-step deploy instructions a non-developer can follow.
