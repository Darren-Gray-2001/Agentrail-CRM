---
name: architecture-decisions
description: "Choose a simple stack and API design that deploys on Netlify, and record the decision."
---

# Architecture decisions
- Prefer the simplest stack that meets the requirements and deploys on Netlify with no extra services.
- Record each decision: context, options, choice, consequences (in `docs/06-architecture.md`).
- API: resource-style paths, JSON in/out, correct status codes, `{ error }` messages a user can act on.
