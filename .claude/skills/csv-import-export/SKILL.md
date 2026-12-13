---
name: csv-import-export
description: "Import and export the team's spreadsheet as CSV safely."
---

# CSV import/export
- Parse CSV in the browser (quoted fields, commas, newlines in quotes); map known columns; ignore unknown ones.
- Preview before import; report rows skipped and why.
- Validate on the server like any create.
- Export: escape quotes; prefix cells starting with `=`, `+`, `-`, `@` with `'` to prevent spreadsheet formula injection.
