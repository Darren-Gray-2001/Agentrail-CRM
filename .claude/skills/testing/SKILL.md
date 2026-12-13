---
name: testing
description: "Write and run tests: API tests with an in-memory store and a browser smoke test."
---

# Testing
- Test every acceptance criterion in `docs/03-requirements.md` that can be automated; list the rest as manual checks.
- API tests: call the function handlers directly with `Request` objects and the in-memory store.
- UI smoke test: Playwright on the built site with mocked or in-memory API.
- Record results (pass/fail, bugs found, fixed?) in `docs/07-qa-report.md`.
