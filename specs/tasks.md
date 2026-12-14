# Tasks: Feature 1 — Families

- Plan: specs/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1: Use the feature branch `feature/families` (already created) | Files: none | Done when: `git branch --show-current` prints `feature/families`
- [x] 2 (R1, R2, R3, R4, R5, R6, R10): Write tests for field validation — valid values accepted, bad values refused with a message, and nothing saved | Files: tests/01-families.test.ts | Done when: the tests run and fail because the rules are not built yet
- [x] 3 (R8): Write tests for eligibility — 24000/3 eligible, 30000/3 review, 36000/3 review, 39000/3 not eligible, plus 8000, 12000 and 12001 boundaries | Files: tests/01-families.test.ts | Done when: the new tests run and fail
- [x] 4 (R7): Write tests for duplicate CNIC, `getFamily`, two desks not sharing data, and saved data loading back | Files: tests/01-families.test.ts | Done when: the new tests run and fail
- [x] 5 (R9): Write a test that `maskCnic` turns 42101-1234567-1 into 42101-*******-1 | Files: tests/01-families.test.ts | Done when: the new test runs and fails
- [x] 6 (R1, R2, R3, R4, R5, R6, R8, R10): Build the private validators, `decideStatus`, and the first part of `registerFamily` so valid families are saved with a status and invalid ones change nothing | Files: lib/ration-desk.ts | Done when: tasks 2 and 3 tests pass and `tests/setup.test.ts` still passes
- [x] 7 (R7): Build the duplicate check with the message "CNIC already registered", plus `getFamily`, `getData` and desk isolation | Files: lib/ration-desk.ts | Done when: task 4 tests pass
- [x] 8 (R9): Build `maskCnic` | Files: lib/ration-desk.ts | Done when: task 5 test passes
- [x] 9 (R8, R10): Build the registration form and success/error messages — numeric fields converted before calling `registerFamily`, eligibility result shown in plain words, form cleared on success | Files: app/page.tsx, app/components/families-panel.tsx, app/globals.css | Done when: a family can be registered by hand, the result appears, and a bad entry shows a message without adding a family
- [x] 10 (R9): Build the family list and browser storage — masked CNIC only, data saved after success and loaded after mount | Files: app/components/families-panel.tsx, lib/desk-storage.ts | Done when: no full CNIC appears on the page and the family list survives a refresh
- [x] 11 (R11, R13): Write tests for input shaping — phone digits only with an 11-digit stop, CNIC dashes after 5 and 12 digits with a 13-digit stop | Files: tests/02-input-format.test.ts | Done when: the new tests run and fail
- [x] 12 (R11, R13): Build `formatPhoneInput` and `formatCnicInput` as pure helpers | Files: lib/input-format.ts | Done when: task 11 tests pass
- [x] 13 (R11, R12, R13): Update the form fields — phone accepts digits only and stops at 11, members is a dropdown of 1 to 20, CNIC inserts dashes automatically after 5 and 12 digits | Files: app/components/families-panel.tsx | Done when: typing behaves as the spec says and the formatted strings are passed to `registerFamily`
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
