---
name: data-modeling
description: "Design entities, fields, validation rules and storage layout."
---

# Data modeling
- Every field: type, required?, limits, default, who sets it (user/server).
- Choose keys so concurrent edits to different records can't overwrite each other.
- Write validation once (Zod schema on the server) and mirror the limits in form hints.
- Plan the migration path when the store changes. Keep `docs/05-data-model.md` current.
