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

# Plan: Feature 2 — Stock

- Spec: specs/spec.md (Feature 2 section, rules F2-R11–F2-R15)

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Extend the existing desk rules and create a separate Stock page at `/stock`, without changing the exported `RationDesk` method names or signatures. Keep stock quantities in the existing `DeskState.stock` record, initialize every item to zero, and implement `addStock` so it validates the item and positive whole-number quantity before changing anything. Return a copy from `getStock` so callers cannot mutate the desk's stock directly. Implement `getLowStockItems` using the confirmed Large-package warning thresholds: below 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, or 4 kg daal; equality with the threshold is not low.

Build a dedicated client-side stock panel for the new route. It must load the current saved desk snapshot with the existing storage helper, create a desk from that snapshot, and persist the updated snapshot after a successful addition. Add shared navigation so volunteers can move between Families and Stock. Both pages must use the same storage key and data shape; do not create a second stock-only store. On failure, show a clear message and leave both the saved data and displayed stock unchanged.

The stock page shows warnings based on the confirmed Large-package thresholds. Separately, prepare a private stock-reduction helper that checks every requested package quantity before changing any stock. If any item is insufficient, it must refuse the whole reduction without changing any item; Feature 3 will compare stock against the family's exact Small or Large package, then call this helper when distributing ration. Keep the package quantities from F2-R13 available to that flow and verify them through the distribution result.

Write focused Vitest tests for stock initialization, valid additions, rejected additions, independence of item quantities, and unchanged state after a failed addition. Do not change the setup test.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Implement `addStock` and `getLowStockItems`, validate stock in saved state, and add a private atomic stock-reduction helper for Feature 3. Preserve the existing public API. Keep package quantities for family sizes 1–4 and 5+ available for distribution. |
| app/layout.tsx | changed | Add navigation links to the Families page (`/`) and Stock page (`/stock`). |
| app/stock/page.tsx | new | Provide the Stock page shell and render the stock panel. |
| app/components/stock-panel.tsx | new | Client-side stock view and add-stock form. Load the shared saved desk snapshot on mount, update stock through the existing desk API, and persist successful changes. |
| app/components/families-panel.tsx | unchanged | Keep family registration separate from stock management. |
| app/globals.css | changed | Add minimal styling for stock page navigation, stock quantities, and the add-stock form, reusing existing form and notice styles where possible. |
| tests/03-stock.test.ts | new | Test stock starts at zero, valid additions, invalid item/quantity rejection, item independence, and no mutation after failure. Package behavior and insufficient-stock distribution checks are covered when Feature 3 is implemented. |
| lib/desk-storage.ts | unchanged | Continue storing and loading the `stock` record as part of the existing desk snapshot. |
| tests/setup.test.ts | unchanged | Keep the setup test unchanged. |

## 3. Data
Continue using the existing saved desk shape; no new storage key or schema version is needed:

```
{
  version: 1,
  families: [],
  stock: { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 },
  slips: []
}
```

- Stock is a `Record<Item, number>` and contains every item even when its quantity is zero.
- Valid additions are positive whole numbers; each addition changes only its selected item.
- When rebuilding state from saved data, accept only finite, whole-number stock quantities greater than or equal to zero; invalid quantities must not create negative or fractional stock.
- A stock addition is validated before state mutation, so a failed request leaves the full stock record unchanged.
- The package mapping is Small for 1–4 members (10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, 2 kg daal) and Large for 5+ members (20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, 4 kg daal). Feature 3 will expose this through the existing `distribute` result.

## 4. Functions
The existing exports and signatures in `lib/ration-desk.ts` remain unchanged.

| Function | Input | Output | Rules |
|---|---|---|---|
| `addStock(item, quantity)` | Item name string and quantity number | `Result`; success updates only that item's stock, failure returns a clear error | F2-R11, F2-R12 |
| `getStock()` | None | A copy of all five item quantities | F2-R11 |
| `getLowStockItems()` | None | A copy of the items whose stock is below their confirmed Large-package amounts; an item exactly at its amount is not low | F2-R14 |
| internal package mapping | Family member count | Exact Small or Large item quantities; no new public export | F2-R13 |
| internal stock-reduction helper | Required package quantities | Success after reducing all quantities, or failure without changing any quantity | F2-R15 |
| `getData()` | None | Snapshot including current stock | Existing saved-data contract |

- `addStock` first checks the item against `ITEMS`, then checks that the quantity is a positive integer, and mutates state only after both checks pass.
- `getStock` returns a new object so external changes cannot mutate the desk.
- Saved stock is accepted only when each tracked quantity is a finite integer greater than or equal to zero; malformed values are ignored using the existing state-loading behavior.
- `getLowStockItems` compares stock against the Large-package thresholds and returns a new list; it does not change stock.
- The private stock-reduction helper checks all requested quantities before mutating state. On failure it returns an error and leaves the entire stock record unchanged; Feature 3 uses it for package distribution.

## 5. Screens
Add a dedicated Stock page at `/stock`:
- Show flour (kg), rice (kg), sugar (kg), oil (litres), and daal (kg), including items with zero stock.
- Provide an item selector containing only the five tracked items and a quantity field for a whole number above zero.
- On successful addition, show confirmation, refresh the quantities, and persist the updated desk data.
- On invalid item or quantity, show a clear error and keep the stock display and saved data unchanged.
- Show a low-stock warning for each item whose quantity is below its Large-package amount; do not warn when the quantity equals that amount.
- Keep Families and Stock as separate destinations, with navigation between `/` and `/stock`.
- Do not add a distribution form in this feature; ration issuance is covered by Feature 3.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| new desk has zero stock for all five items | F2-R11-a | tests/03-stock.test.ts |
| valid stock addition updates only the selected item | F2-R12-a | tests/03-stock.test.ts |
| zero, negative, or fractional additions are rejected without changes | F2-R12-b | tests/03-stock.test.ts |
| unknown item is rejected without changing stock | F2-R12-c | tests/03-stock.test.ts |
| each item warns below its Large-package threshold but not at the threshold | F2-R14-a, F2-R14-b, F2-R14-c | tests/03-stock.test.ts |
| stock getter returns a copy | Stock data contract | tests/03-stock.test.ts |
| saved stock rejects negative, fractional, or non-finite quantities | F2-R15, saved-data invariant | tests/03-stock.test.ts |
| package quantities and family-size boundary of 4/5 | F2-R13-a, F2-R13-b | Feature 3 distribution tests |
| guarded reduction refuses an insufficient package and leaves all stock unchanged | F2-R15-a | Feature 3 distribution tests |

## 7. Risks
- R14 uses explicit Large-package thresholds and warns only when stock is below the amount; equality is not low.
- Stock is already part of the saved desk object. Keep the storage key and existing schema stable so family records and stock continue to load together.
- Families and Stock are separate pages but share one saved desk snapshot. Each page must load the current snapshot before creating its desk and persist the complete updated snapshot after a successful action, so stock updates do not overwrite family records.
- Validate the entire stock addition before mutation. Failed additions must not partially update state or local storage.
- `addStock` accepts an item as a string by contract, so runtime validation against `ITEMS` is required even if the UI uses a fixed selector.
- Package quantities and the atomic stock-reduction guard are used by Feature 3; verify them through distribution tests rather than adding new public API solely for tests.
