# Plan: Feature 1 — Families

- Spec: specs/spec.md (Feature 1 section, rules R1–R10)

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Put all decision and validation rules in `lib/ration-desk.ts` as pure functions with no React, DOM or storage code. Keep the exact exported names and signatures already in that file, because the lead's tests call them. Implement the Feature 1 slice of `createRationDesk` (`registerFamily`, `getFamily`, `getData`) and the `maskCnic` function; leave the stock, distribution and report methods as empty placeholders with the correct return shapes until Features 2–4. Keep input shaping separate from the rules: pure helpers in `lib/input-format.ts` turn typed characters into the phone and CNIC strings the rules expect, and the members field uses a fixed dropdown. Write the Vitest tests for every acceptance criterion and every input-shaping rule first, then build the helpers and rules until all tests pass. Finally add a client-side form page that uses those helpers, calls the rules and saves the desk data in the browser.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Implement `maskCnic`, validation helpers, status decision, and the Feature 1 methods of `createRationDesk`. Keep every exported name, input and output unchanged. |
| lib/desk-storage.ts | new | Two small helpers to read and write the desk data in `localStorage` (key `ration-desk:v1`). Guarded so it is safe during server rendering. No rules in this file. |
| lib/input-format.ts | new | Pure input-shaping helpers: keep only phone digits up to 11, and insert the two CNIC dashes after 5 and 12 digits. No ration rules, no React. |
| tests/01-families.test.ts | new | Tests for R1–R10 acceptance criteria and the edge cases from the spec. |
| tests/02-input-format.test.ts | new | Tests for R11–R13 input shaping: no dashes or symbols in phone, 11-digit limit, automatic CNIC dashes, 13-digit limit. |
| app/page.tsx | changed | Server-rendered page shell with the Ration Desk heading and the families panel. |
| app/components/families-panel.tsx | new | `"use client"` panel: registration form with the constrained phone, members and CNIC fields, error message, family list with masked CNICs and status badges. Loads and saves data via `lib/desk-storage.ts`. |
| app/globals.css | changed | Minimal styling for the form, messages and family list. |
| tests/setup.test.ts | unchanged | Keep it exactly as it is. |

## 3. Data
Internal state kept by a desk, returned from `getData()` and accepted again by `createRationDesk(saved)`:

```
{
  version: 1,
  families: [
    { name: "Ali Khan", cnic: "42101-1234567-1", phone: "03001234567",
      area: "Orangi", members: 3, income: 24000, status: "eligible" }
  ],
  stock: { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 },
  slips: []
}
```
- `families` is in registration order; `status` is stored at registration and returned by `registerFamily`.
- `stock` and `slips` are empty placeholders so the saved shape stays stable when Features 2 and 3 are added.
- `DeskData` stays exported as `unknown`; an internal, typed `DeskState` is used inside `lib/ration-desk.ts` and validated when data is loaded, so the public signature does not change.

## 4. Functions
Only `maskCnic` and `createRationDesk` are exported from `lib/ration-desk.ts` (as today); the helpers listed under them are private to that file. The two input helpers live in `lib/input-format.ts` and are exported from that file only.

| Function | Input | Output | Rules |
|---|---|---|---|
| `maskCnic(cnic)` | CNIC string | `42101-*******-1` (7 middle digits replaced by 7 asterisks) | R9 |
| `formatPhoneInput(typed)` | raw text typed into the phone field | digits only, no dashes or symbols, at most 11 digits | R11 |
| `formatCnicInput(typed)` | raw text typed into the CNIC field | digits grouped 5-7-1 with a dash inserted after the 5th and 12th digits, at most 13 digits | R13 |
| `isValidName(name)` | name string | boolean: only letters and spaces, at least 3 letters | R1 |
| `isValidCnic(cnic)` | CNIC string | boolean: `5 digits - 7 digits - 1 digit` | R2 |
| `isValidPhone(phone)` | phone string | boolean: exactly 11 digits, starts with `03` | R3 |
| `isValidArea(area)` | area string | boolean: exact match in `AREAS` | R4 |
| `isValidMembers(members)` | number | boolean: whole number 1–20 | R5 |
| `isValidIncome(income)` | number | boolean: whole number >= 0 | R6 |
| `decideStatus(income, members)` | income and members | `eligible`, `review` or `not_eligible` using `income / members` with no rounding | R8 |
| `validateFamily(input, families)` | `FamilyInput` and current families | `undefined` when valid, otherwise a clear error string (`"CNIC already registered"` for duplicates) | R1–R7, R10 |
| `createRationDesk(saved?)` | optional saved desk data | `RationDesk`: `registerFamily`, `getFamily`, `getData` implemented; other methods return empty/zero placeholders | R1–R10 |

- `registerFamily` validates first, then creates the `Family` with its `status`, pushes it, and returns `{ ok: true, status }`. Any failure returns `{ ok: false, error }` and changes nothing (R10).
- `getFamily` looks up by exact CNIC and returns the stored family or `undefined`.
- `getData` returns a copy of the current state so callers cannot mutate the desk's data directly.
- Each desk keeps its own state; two desks never share families.
- The members field is a dropdown with only the values 1 to 20, so a value above 20 cannot be entered at all (R12). It is converted to a number before `registerFamily` is called.
- Phone and CNIC values stay strings so leading zeros are preserved; only the input helpers change what the volunteer can type before `registerFamily` receives it.

## 5. Screens
A single page at `/`:
- A heading and a short explanation of the desk.
- A registration form with fields for name, CNIC, phone, area (a fixed list from `AREAS`), members and income.
  - **Phone:** digits only, no dashes; `inputMode` is numeric and entry stops at 11 characters. Every change is passed through `formatPhoneInput` before it is stored in form state.
  - **Members:** a dropdown containing only 1 to 20; nothing higher can be chosen.
  - **CNIC:** digits only with dashes added automatically — after the first 5 digits and again after the next 7 digits, just before the final digit. Every change is passed through `formatCnicInput`; entry stops at 13 digits.
  - Income is a numeric input; the client converts members and income to numbers before calling `registerFamily`.
- A **Register family** button. On success the form clears, a success message shows the eligibility result in plain words (`eligible`, `review` — send to a supervisor, `not eligible`), and the family is added to the list. On failure a clear error message is shown and nothing is added.
- A list of registered families showing name, masked CNIC, phone, area, members, income and status. The full CNIC is never rendered.
- Data is loaded from `localStorage` after the component mounts (in `useEffect`) to avoid a server/client hydration mismatch, and saved after every successful registration.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| name with 3 letters is accepted | R1-a | tests/01-families.test.ts |
| name with 2 letters is refused | R1-b | tests/01-families.test.ts |
| name with letters and spaces is accepted | R1-c | tests/01-families.test.ts |
| name with digits is refused | R1-d | tests/01-families.test.ts |
| valid CNIC is accepted | R2-a | tests/01-families.test.ts |
| CNIC with 6 middle digits is refused | R2-b | tests/01-families.test.ts |
| valid phone is accepted | R3-a | tests/01-families.test.ts |
| 10-digit phone is refused | R3-b | tests/01-families.test.ts |
| phone not starting with 03 is refused | R3-c | tests/01-families.test.ts |
| area from the list is accepted | R4-a | tests/01-families.test.ts |
| area outside the list is refused | R4-b | tests/01-families.test.ts |
| members 1 and 20 are accepted | R5-a | tests/01-families.test.ts |
| members 0 and 21 are refused | R5-b | tests/01-families.test.ts |
| fractional members are refused | R5-c | tests/01-families.test.ts |
| income 0 is accepted | R6-a | tests/01-families.test.ts |
| negative income is refused | R6-b | tests/01-families.test.ts |
| fractional income is refused | R6-c | tests/01-families.test.ts |
| first use of a CNIC is accepted | R7-a | tests/01-families.test.ts |
| duplicate CNIC refused with the message and no second record | R7-b | tests/01-families.test.ts |
| income 24000 / 3 members is eligible | R8-a | tests/01-families.test.ts |
| income 30000 / 3 members is review | R8-b | tests/01-families.test.ts |
| income 36000 / 3 members is review | R8-c | tests/01-families.test.ts |
| income 39000 / 3 members is not eligible | R8-d | tests/01-families.test.ts |
| CNIC is masked with 7 asterisks | R9-a | tests/01-families.test.ts |
| one bad field saves nothing and shows a message | R10-a | tests/01-families.test.ts |
| phone keeps digits only and stops at 11 | R11-a, R11-b | tests/02-input-format.test.ts |
| members choices are exactly 1 to 20 | R12-a, R12-b | tests/02-input-format.test.ts |
| CNIC gets a dash after 5 digits and after 12 digits | R13-a, R13-b | tests/02-input-format.test.ts |
| CNIC stops at 13 digits | R13-c | tests/02-input-format.test.ts |
| edge cases: empty name, spaces, spaced CNIC, duplicate with other details, income 8000 / 12001 / 0, wrong-case area, pasted CNIC without dashes, phone with a dash | section 5 of the spec | tests/01-families.test.ts, tests/02-input-format.test.ts |
| two desks do not share families | contract in lib/ration-desk.ts | tests/01-families.test.ts |
| saved data loads back with the same families | contract in lib/ration-desk.ts | tests/01-families.test.ts |

## 7. Risks
- The lead's tests depend on the exact contract in `lib/ration-desk.ts`. Do not rename, remove or change the signature of any export; add helpers as private functions only.
- HTML number inputs produce strings. Convert in the client with `Number(...)`, but reject an empty string first so `Number("")` does not become `0`.
- `localStorage` is unavailable during server rendering. Load it in `useEffect` only, or the page will fail to build/hydrate.
- The status comparison uses exact division with no rounding; test the 8000 and 12000 boundaries explicitly (8000 eligible, 12000 review, 12001 not eligible).
- Do not trim or reformat CNIC, phone, area or number strings inside the rules — the spec requires exact formats. Only the area list from `AREAS` is used for the dropdown.
- Next.js 16 uses Turbopack by default and has removed `next lint`; do not add custom webpack config or deprecated APIs. The form uses `"use client"` with React state — no server actions or route handlers are needed for this feature.
- Phone and CNIC must remain strings: converting them to numbers would drop a leading zero and break R2/R3. The input helpers must preserve order and leading zeros.
- Auto-inserted dashes must not be counted as digits. `formatCnicInput` should work from the digits only, so pasting a formatted or unformatted CNIC and deleting characters both behave predictably; the same idea applies to a phone pasted with dashes.
- The 11-digit phone limit and 13-digit CNIC limit are input constraints only. The rules in `lib/ration-desk.ts` still validate the final strings, so a corrupt saved value cannot slip through.
- Do not move the input helpers into `lib/ration-desk.ts`; that file must stay free of UI formatting concerns.
