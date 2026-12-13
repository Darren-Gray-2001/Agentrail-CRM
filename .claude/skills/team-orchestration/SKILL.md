---
name: team-orchestration
description: "Run the software team: sequence work, run independent agents in parallel, review, and report."
---

# Team orchestration
1. Product manager writes/updates requirements first.
2. In parallel when inputs are ready: workflow designer, data modeler, architect.
3. Then front-end and back-end developers in parallel against the agreed API.
4. Then in parallel: QA tester and security reviewer; UX designer reviews screens.
5. Fix loop: route each bug to its owner; re-test.
6. DevOps verifies build and deploy config; push to main.
7. Report: what was built, test results, what's left for the next version.
Launch every agent whose inputs are ready at the same time; wait only on true dependencies.
