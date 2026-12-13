---
name: netlify-functions-backend
description: "Build Netlify Functions (Node, ES modules) with validation, auth and Netlify Blobs storage."
---

# Netlify Functions back end
- One function file per resource; `export const config = { path: "/api/..." }`.
- Validate every input with Zod; return 400 with a clear message on bad input, 404 for missing records.
- Check the optional `APP_PASSWORD` (constant-time compare) on every request.
- Storage through one module (`lib/store.mjs`) so tests can swap in memory.
- Never log request bodies containing personal data.
