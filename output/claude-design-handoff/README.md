# FoodBankHub — Claude Design handoff

This folder is a compact design handoff for redesigning the existing FoodBankHub system. Start with `FoodBankHub_Claude_Design_Brief.md`. It explains the product, its users, workflows, rules that must survive the redesign, current screen inventory, visual direction, and review checklist.

## Included visuals

- `screenshots/historical-data-error.png` — the actual user-provided browser error screenshot for `/forecasting/historical-data/`, from before the migration issue was fixed. Treat this only as a reliability/error-state reference, not the desired visual design.
- `visual-assets/login-foodbank.png` — the project's food bank hero image used by the login interface; this is an image asset, not a screenshot.
- The brief includes a workflow diagram and a text screen map. Earlier provider dashboard, tour, registration, order, and chart screenshots were visible in the conversation but were not available as local image files when this package was assembled. They are described in the brief rather than represented as fabricated screenshots.

## Important note

This brief is based on the local project structure, routes, docs, and the user's requirements. It is a design handoff, not a request to change business rules or rewrite the backend. Keep the current Django implementation and its role-based workflows in view while proposing the new interface.
