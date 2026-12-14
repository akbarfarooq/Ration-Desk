# AGENTS.md: rules for AI in this project

<!-- HOW TO FILL THIS FILE
Write short, clear rules. AI reads this file before every task.
Replace every "Write here" line. Look at the assignment, Part 6, for examples.
Write rules about HOW to work. Do not write features here: features go in specs. -->

## 1. About the project
<!-- 2 or 3 lines: what is this app, and who uses it? -->
Ration Desk is a web app for a welfare desk in Karachi that provides monthly ration to families in need.
Volunteers use it to register families, track stock, and distribute ration; supervisors check difficult cases.

## 2. Tech and folders
<!-- Which tools? Which folder holds what? -->
- Next.js (App Router) with TypeScript. Tests with Vitest.
- Write here: what goes in app/, lib/, tests/ and specs/

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
- Use a spec-driven workflow: document each feature and its product requirements in the spec before implementation.
- Create a technical plan from the spec plan.md, then break the plan into ordered tasks in taks.md. Split long work into phases and mark tasks complete as they are finished.
- For a new feature or a substantial feature change, update the spec first, then the plan and task list, before building. Minor UI or code changes may be made directly.

## 5. Code rules

- Use TypeScript and follow the existing Next.js App Router structure; keep pages and UI in `app/`.
- Keep ration rules in `lib/ration-desk.ts`. Do not put React, UI, or persistence code in that file.
- Preserve the exported names, inputs, and outputs in `lib/ration-desk.ts`; the lead's tests depend on this contract.
- Keep functions focused and typed, and return clear error messages for failed actions.

## 6. Testing rules
- Use Vitest and put tests in `tests/*.test.ts`.
- Add focused tests for the requirements and behavior changed, including relevant invalid inputs and edge cases.
- Keep `tests/setup.test.ts`; do not delete or weaken tests to make a change pass.
- Run `npm test` after code changes and fix failures before considering the task complete.

## 7. Git rules
- Use a separate branch for each feature or task; do not push directly to `main`.
- Keep commits focused and use short, descriptive commit messages and ask before commit if yes so do other i will commit and push myself.

## 8. Safety and data
- Use only made-up names, CNICs, and phone numbers; never use real people's details.
- Never display a full CNIC; mask its middle digits in the UI.
- Do not commit secrets. Ask before installing packages or deleting files.

## 9. A task is done when
- Mark a task complete in the task list only after `npm test` and `npm run build` both pass.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
