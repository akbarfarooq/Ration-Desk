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

# Plan: Feature 3 — Distribution Day

- Spec: specs/spec.md (Feature 3 section, rules F3-R16–F3-R21)

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Implement the existing `distribute(cnic, date)` method without changing its signature. Validate the date as `YYYY-MM-DD`, find the registered family, confirm its current status is eligible, and check its prior successful distributions for the same `YYYY-MM` from the volunteer-entered date. Determine the Small or Large package from family size, then check and reduce all required stock atomically with the private reduction helper from Feature 2. A failed check must not change stock, distribution history, or slip numbering.

For a successful distribution, create the next six-digit slip number, reduce stock, and record the entered date, family identity and area, slip, and package. Persist this history with the existing desk snapshot so month limits, reports, and sequential slip numbers survive reloads. Add a separate `/distribution` page with shared navigation; use the existing storage helper and render CNICs masked wherever they appear.

Use the entered date's `YYYY-MM` to enforce one successful distribution per family per month. Do not convert the date-only value through a time zone. Slips start at `000001`, increment sequentially, and continue from saved data without resetting. Write tests before implementing the rules and UI.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Implement `distribute`, date/family/status/month validation, package selection, atomic stock reduction, slip assignment, and distribution history. Preserve the existing public method signature. |
| lib/desk-storage.ts | changed | Extend the saved desk type to include distribution history while continuing to load existing family/stock/slip data. |
| app/layout.tsx | changed | Add navigation to Distribution alongside Families and Stock. |
| app/distribution/page.tsx | new | Provide the Distribution page shell. |
| app/components/distribution-panel.tsx | new | Let volunteers request ration by CNIC, show clear success/refusal messages and the slip number, and persist successful distributions using the shared desk snapshot. |
| app/globals.css | changed | Style the distribution form, receipt/slip result, and status messages using existing patterns. |
| tests/04-distribution.test.ts | new | Test eligibility, CNIC lookup, date/month limits, package selection, atomic stock reduction, and slip numbering/persistence. |
| tests/setup.test.ts | unchanged | Keep the setup test unchanged. |

## 3. Data
Extend the saved desk state with distribution records while preserving the existing `families`, `stock`, and `slips` fields:

```
{
  version: 1,
  families: [...],
  stock: { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 },
  slips: ["000001"],
  distributions: [
    {
      cnic: "42101-1234567-1",
      area: "Orangi",
      date: "2026-12-14",
      slip: "000001",
      package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }
    }
  ]
}
```

- Add a typed internal distribution record and validate it when loading saved data. Older saved snapshots without `distributions` load with an empty history.
- Record only successful distributions. Store the entered date, family CNIC and area, slip number, and exact package quantities; keep full CNIC only in business data and mask it in user-visible output.
- Keep slip strings in their existing array and append the same number to the distribution record. Generate the next slip from the highest valid saved slip number plus one, padded to six digits, so numbering continues after reload and never resets.
- Use the entered date's `YYYY-MM` portion for the monthly duplicate check and for later report aggregation.

## 4. Functions
Keep the existing exported names, inputs, and outputs in `lib/ration-desk.ts`.

| Function | Input | Output | Rules |
|---|---|---|---|
| `distribute(cnic, date)` | CNIC and date string `YYYY-MM-DD` | Existing `Result<{ slip: string; package: Record<Item, number> }>` | F3-R16–F3-R21 |
| private package mapping | Member count | Small package for 1–4, Large for 5+ | F2-R13, F3-R19 |
| private stock-reduction helper | Required package quantities | Success after reducing all quantities, or failure with no stock mutation | F2-R15, F3-R19, F3-R20 |
| private slip-number helper | Saved slip history | Next sequential, six-digit-padded string | F3-R21 |

- Validate before changing state: valid date, registered family, eligible status, no successful distribution for the same CNIC and month, and enough stock for every item.
- If several items are short, include every insufficient item in the clear error; do not reduce any stock.
- Call the stock-reduction helper only after all refusal checks pass. Add distribution history and slip number only after successful reduction.
- Reject malformed or impossible calendar dates rather than recording a distribution in an invalid month.

## 5. Screens
Add a Distribution page at `/distribution`:
- Provide a CNIC lookup/request form and a button to request ration.
- On refusal, show a clear reason. For stock shortages, identify every insufficient item; do not show a slip number or update saved state.
- On success, show the assigned slip number and package quantities, refresh any displayed stock, and save the complete updated desk snapshot.
- Mask CNICs in confirmations, history, and other visible results.
- Add navigation among Families, Stock, and Distribution.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| eligible registered family receives the Small package | F3-R16-a, F3-R19-a | tests/04-distribution.test.ts |
| family of 5 receives the Large package | F3-R19-b, F3-R20-b | tests/04-distribution.test.ts |
| review and not-eligible families are refused with no changes | F3-R16-a | tests/04-distribution.test.ts |
| unregistered CNIC is refused with no changes | F3-R17-a | tests/04-distribution.test.ts |
| repeat request in the same month is refused and the following month is allowed | F3-R18-a, F3-R18-b | tests/04-distribution.test.ts |
| malformed or impossible date is rejected without changing state | F3-R18 date format | tests/04-distribution.test.ts |
| one or multiple insufficient items refuse the whole package atomically | F3-R19-a, F3-R19-b | tests/04-distribution.test.ts |
| successful distribution subtracts every exact package quantity | F3-R20-a, F3-R20-b | tests/04-distribution.test.ts |
| first slip is 000001 and the next slip increments | F3-R21-a, F3-R21-b | tests/04-distribution.test.ts |
| slip sequence continues after saving and reloading | F3-R21-c | tests/04-distribution.test.ts |
| any failed request leaves stock, history, and slip sequence unchanged | F3 edge cases | tests/04-distribution.test.ts |

## 7. Risks
- The current saved shape has only slip strings; monthly reports also need distribution dates, areas, and package quantities. Add validated history while preserving old snapshots and the existing public API.
- Slip numbering must use saved history and never reset. Do not derive it from a monthly count.
- A distribution must check every refusal condition before changing stock; partial stock reduction or a recorded slip on failure would violate the spec.
- The entered date is date-only; avoid UTC/local-time conversions that could move a distribution to a different month.
- Full CNICs are needed for internal lookup and reporting, but must be masked in every user-visible result.

# Plan: Feature 4 — Monthly Report

- Spec: specs/spec.md (Feature 4 section, rules F4-R22–F4-R26)

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Implement the existing `getMonthlyReport(month)` method by aggregating successful distribution records from Feature 3 whose date begins with the requested `YYYY-MM`. Initialize every area count and item usage to zero before aggregation, so zero-activity areas and items remain present. Count served families from successful distributions and sum the package quantities recorded for each distribution.

For `notServed`, use currently eligible family records with no successful distribution in the selected month, matching the client's answer. Keep the report's existing public type and order family CNICs by registration order. Add a separate `/reports` page with a month selector, report tables, and a CSV download. Generate CSV from report data with a small pure serializer, escape CSV cells correctly, and mask CNICs in the report UI and CSV.

Write focused tests for report aggregation and CSV content before adding the UI. Do not change the setup test.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | Implement `getMonthlyReport` from successful distribution history; preserve its existing return shape and include every area and item. |
| lib/report-csv.ts | new | Convert a monthly report into CSV rows, escape commas, quotes, and line breaks, and mask not-served CNICs for export. |
| app/layout.tsx | changed | Add navigation to Reports. |
| app/reports/page.tsx | new | Provide the Reports page shell. |
| app/components/report-panel.tsx | new | Select a month, display all report sections, and download the selected report as CSV. |
| app/globals.css | changed | Style report summaries, area/item tables, not-served list, and download action. |
| tests/05-monthly-report.test.ts | new | Test report totals, every area/item including zeros, month filtering, stock-use totals, and not-served families. |
| tests/06-report-csv.test.ts | new | Test CSV content, zero values, masked identifiers, and correct escaping of CSV special characters. |
| lib/desk-storage.ts | unchanged | Continue reading and writing the shared desk snapshot. |
| tests/setup.test.ts | unchanged | Keep the setup test unchanged. |

## 3. Data
Use existing family and distribution records; do not save a separate report snapshot:

- The selected month uses `YYYY-MM` and matches the first seven characters of each successful distribution's entered date.
- `familiesServed` is the number of successful distribution records for that month.
- `byArea` always contains all `AREAS`, initialized to zero, then incremented for each matching distribution.
- `stockUsed` always contains all `ITEMS`, initialized to zero, then sums the package quantities in matching distribution records.
- `notServed` contains currently eligible registered families without a successful distribution in that month, in family registration order, as required by the existing `MonthlyReport` type.
- The CSV is generated from `MonthlyReport`; do not store a separate CSV or report snapshot.

## 4. Functions
Preserve the existing `RationDesk` and `MonthlyReport` public shapes.

| Function | Input | Output | Rules |
|---|---|---|---|
| `getMonthlyReport(month)` | Month string `YYYY-MM` | Existing `MonthlyReport` with total, every area, every item, and not-served CNICs | F4-R22–F4-R25 |
| `createMonthlyReportCsv(report)` | A `MonthlyReport` | CSV string with summary, area counts, item usage, and not-served identifiers | F4-R26 |
| `maskCnic(cnic)` | CNIC string | Masked CNIC for visible report and CSV output | R9 |

- Initialize all area and item values before aggregation, so no-data reports return zeroes rather than missing keys.
- Include only successful distributions; refused requests do not affect counts or stock usage.
- Determine not-served families by checking current family status and absence of a successful distribution in the selected month; preserve registration order.
- Escape each CSV field by quoting values that contain commas, quotes, or line breaks and doubling embedded quotes.

## 5. Screens
Add a Reports page at `/reports`:
- Let the user select a month and view the total families served.
- Show counts for all five areas and quantities used for all five items, including zero values.
- Show the not-served list using masked CNICs; do not render a full CNIC on screen.
- Provide a download action that creates a CSV for the selected month, including every report section and masked family identifiers.
- Add navigation among Families, Stock, Distribution, and Reports.
- If there is no activity in the selected month, show zero counts and quantities and an empty not-served list.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| count successful distributions in the selected month | F4-R22-a | tests/05-monthly-report.test.ts |
| include all areas and show zero for areas without service | F4-R23-a | tests/05-monthly-report.test.ts |
| sum package quantities used in the selected month | F4-R24-a | tests/05-monthly-report.test.ts |
| list current-eligible families without service in registration order | F4-R25-a | tests/05-monthly-report.test.ts |
| exclude failed distributions and other months | F4 edge cases | tests/05-monthly-report.test.ts |
| zero-activity report contains all areas and items with zero values | F4 edge cases | tests/05-monthly-report.test.ts |
| CSV contains total, all areas/items, and not-served identifiers | F4-R26-a | tests/06-report-csv.test.ts |
| CSV masks CNICs and correctly escapes special characters | R9, CSV serialization | tests/06-report-csv.test.ts |

## 7. Risks
- Report correctness depends on Feature 3 saving a successful distribution's date, area, and exact package quantities. Complete the distribution-history contract first.
- The client answered that not-served families are based on current eligibility status. Do not create a historical eligibility snapshot unless the spec changes.
- Preserve the existing `MonthlyReport` output shape because the rules file is a tested contract.
- CSV output must contain all report information while preserving zero values and masking CNICs; test generated content rather than only testing that a download button exists.


# Plan: Feature 5 — Database

- Spec: specs/spec.md (Feature 5 section, rules F5-R1–F5-R7)
- Change card: Level 2 (shared Postgres database)

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Keep `lib/ration-desk.ts` as the untouched rules contract: the same exported names, inputs and outputs, still pure and synchronous, with no network or storage code. Put every database call in one server-only module that creates its client **inside each function** — never at the top of a file — so a build with no Supabase variables still succeeds.

Define four tables in `db/schema.sql`: families, stock, ration distributions, and the last slip number. Enable row-level security on every table with no policies. Only server code using the secret key reaches them; no browser database client is created.

Add one server API (`GET` and `POST` on a desk route) as the only path between the panels and the database. All mutating requests follow the same sequence:

1. Read the four tables and rebuild a desk snapshot.
2. Recreate the desk with `createRationDesk(snapshot)`.
3. Call the requested rule method (`registerFamily`, `addStock`, `distribute`, `getMonthlyReport`, later `approveFamily`).
4. Write the changed snapshot back through **one** SQL function so all tables change together and a failed write cannot leave a half-written record.

The SQL function only inserts/updates/deletes rows from the values it is given. It makes no eligibility, stock, month or slip decisions, so all rules stay in the rules file. The browser sends only an action name and its input, never a snapshot of its own.

Replace the panels' browser-storage load/save with fetch calls to this API, keeping the same forms, masked CNICs and notices. Add loading and server-error states so a slow first request (a paused free project) does not look like empty data.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| db/schema.sql | new | Creates the four tables, enables RLS with no policies, and defines the single `apply_desk_snapshot` write function. |
| lib/db.ts | new | Server-only. Creates a Supabase client inside each function from the URL and secret key. Exposes `readDesk()`, `applyDesk(snapshot)` and the pure row↔snapshot mappers. No rules, no React. |
| app/api/desk/route.ts | new | `GET` returns the current snapshot; `POST` accepts `{ action, payload }`, runs the rule, applies the new snapshot, and returns `{ result, data }`. |
| lib/desk-api.ts | new | Small client-side fetch wrappers `loadDesk()` and `runAction()` for the panels. No database import. |
| app/components/families-panel.tsx | changed | Replace `loadSavedDesk`/`saveDesk` with `lib/desk-api`; keep input shaping, masking and notices; add loading/error. |
| app/components/stock-panel.tsx | changed | Same switch to server load/save; keep warnings and notices. |
| app/components/distribution-panel.tsx | changed | Same switch; slip result comes from the server result. |
| app/components/report-panel.tsx | changed | Load the snapshot from the server; CSV is still generated in the browser from report data. |
| app/layout.tsx | changed | Footer must stop saying records stay in this browser. |
| .env.example | changed | It currently lists *Neon* variables, which do not match this card. Replace with the Supabase URL, publishable key, secret key (server-only) and, for Feature 6, `SUPERVISOR_EMAILS`. |
| package.json, package-lock.json | changed | Add `@supabase/supabase-js` as the card instructs; commit both. |
| tests/07-database.test.ts | new | Pure snapshot/row mapper tests (round-trip and malformed rows). No database connection. |
| lib/desk-storage.ts | unchanged, unused | Stop importing it in panels. Do not delete it without asking. |
| tests/setup.test.ts | unchanged | Keep exactly as it is. |

## 3. Data
Four tables, each holding one kind of data rather than one big text field:

```
families      id, name, cnic (unique), phone, area, members, income, status, created_at
stock         id = 1 single row, flour, rice, sugar, oil, daal (whole numbers >= 0)
distributions id, cnic, area, date (text YYYY-MM-DD), slip (text),
              flour, rice, sugar, oil, daal (exact package quantities)
slip_counter  id = 1 single row, last_slip (whole number, starts at 0)
```

The snapshot passed to and from `createRationDesk` keeps its existing shape:

```
{ version: 1, families: [...], stock: {...}, slips: [...], distributions: [...] }
```

- `slips` is rebuilt from the distribution rows' slip values in order; `slip_counter.last_slip` holds the last number and is written in the same SQL call. The rules still generate the next slip with their own helper.
- Store the distribution date as text so no time-zone conversion can move it into a different `YYYY-MM`.
- Store `status` as text. The rules' loader ignores malformed rows, so bad stored data cannot create an invalid desk.
- An empty database yields an empty snapshot; the panels render the same empty states as today.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `readDesk()` | none | `DeskData` snapshot from the four tables | F5-R1, F5-R2, F5-R3 |
| `applyDesk(snapshot)` | snapshot from `getData()` | success or a clear error | F5-R3, F5-R5, F5-R7 |
| `rowsToSnapshot(rows)` / `snapshotToRows(snapshot)` | table rows / snapshot | snapshot / rows (pure) | F5-R3 |
| `GET /api/desk` | none | current snapshot | F5-R1 |
| `POST /api/desk` | `{ action, payload }` | `{ result, data }` | F5-R1, F5-R6 |
| `runDeskAction(snapshot, action, payload)` | snapshot + action + input | rule result + new snapshot; server-only dispatcher | F5-R6 |

- Clients are created inside functions from environment variables; no module-level client, no secret key in a `NEXT_PUBLIC_` name, no import of `lib/db.ts` into any `"use client"` file.
- `applyDesk` calls one SQL function for all tables. The function takes rows, not decisions; it locks the singleton `slip_counter` row first so two devices writing at once cannot overwrite each other.
- The dispatcher only calls methods that already exist on `RationDesk`; the rules file gains no parameters and no persistence code.
- Rules tests import only `lib/ration-desk.ts` (and `lib/input-format.ts` / `lib/report-csv.ts` as today), so they need no database.

## 5. Screens
No new pages. The existing `/`, `/stock`, `/distribution` and `/reports` pages keep their layout and behaviour:

- Panels fetch the snapshot on mount and after each successful action; the server is the only writer.
- Success and refusal messages come from the rule result returned by the server.
- Two devices opening the live link see the same families, stock, slips and report.
- The footer and any copy about browser-only storage are updated.
- A paused/free project's slow first request shows a loading state rather than "no records".

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| snapshot maps to rows and back without losing families, stock, slips or distributions | F5-R3 | tests/07-database.test.ts |
| malformed or missing table rows load as an empty desk | F5-R3, F5-R7 | tests/07-database.test.ts |
| all rules tests still pass unchanged with no database | F5-R7 | tests/01–06, tests/setup.test.ts |
| build succeeds with no Supabase variables set | F5-R7 | `npm run build` check |
| schema SQL creates all four tables with RLS on and no policies | F5-R3, F5-R4 | run in the Supabase SQL editor; manual check |
| data survives clearing browser storage; two devices show the same data | F5-R1, F5-R2 | manual check on the live link |

## 7. Risks
- Supabase's client uses PostgREST, which has no transaction across separate calls. Write through one SQL function; that function must contain persistence only, never ration decisions.
- CI and local builds have no Supabase variables. Creating clients inside functions is required, not optional; verify a clean build.
- The secret key bypasses RLS. Keep it out of `NEXT_PUBLIC_` names, out of commits and out of client bundles. The publishable key may be public, but no browser client is given direct table access.
- RLS on every table with no policies is the access control; do not add policies that let the browser read rows.
- `.env.example` still names Neon; correct it to the Supabase variables from the card before anyone copies it.
- Concurrent writes from two devices must lock the counter row in the SQL function, or one device's change can be lost.
- The free project pauses after about a week without activity; restore it in the dashboard and expect a slow first request.
- Keep the existing `DeskData` shape so `createRationDesk(snapshot)` and `getData()` need no changes.
- Do not delete `lib/desk-storage.ts` without asking, even after the panels stop using it.


# Plan: Feature 6 — Login and roles

- Spec: specs/spec.md (Feature 6 section, rules F6-R1–F6-R8)
- Needs: Feature 5 (Database) complete first.
- Change card: Level 3 (Supabase Auth)

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Add email/password auth with `@supabase/ssr`, following the current official Next.js server-side Supabase guide rather than memory of an older version. In the installed Next.js 16.5.1 the `middleware.ts` convention is deprecated and renamed to `proxy.ts` (verified in the local docs at `next/dist/docs/app/api-reference/file-conventions/proxy.md`), so the root file is `proxy.ts` and its function is `proxy(request)`.

Use two small helpers as the guide shows: one for server code that reads cookies and exposes a verified `getUser()`, and one for the proxy that refreshes the session cookies and redirects signed-out users to `/sign-in`.

Keep authorization decisions pure and testable: `canApprove(email, supervisors)` in its own file, and family approval as a rule in the rules file. Add one optional field to `Family` for the approver and one nullable column to the families table. Every protected page and API action calls the verified `getUser()` and then `canApprove(...)` with the configured supervisor list. Buttons are only a convenience; the server refusal is the security boundary. For "any action the client says needs a supervisor", provide a reusable server guard now and apply it to family approval; the concrete extra action arrives in a later client change, so do not invent a new action UI in this feature.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/supabase/server.ts | new | Server-only. Creates the SSR client inside a function, reads cookies through `next/headers`, and exposes `getUser()` via `supabase.auth.getUser()`. |
| lib/supabase/proxy.ts | new | `updateSession(request)` refreshes auth cookies and redirects signed-out users to `/sign-in`. |
| proxy.ts (project root) | new | Exports `proxy(request)` plus a matcher that excludes static assets; calls `updateSession`. |
| lib/roles.ts | new | Pure `canApprove(email, supervisors)` reading the supervisor list. No React, no database, no cookies. |
| lib/ration-desk.ts | changed | Add `approveFamily(cnic, supervisor)` to `RationDesk` and an optional `approvedBy` field on `Family`. Do not rename or change any existing export, input or output. |
| db/schema.sql | changed | Add nullable `approved_by` to the families table and let the write function carry it. |
| lib/db.ts | changed | Include `approvedBy` when reading and writing family rows. Client still created inside functions. |
| app/api/auth/route.ts | new | Sign-up, sign-in and sign-out using the SSR client; sets and clears the session cookie. |
| app/sign-in/page.tsx, app/sign-up/page.tsx | new | Email and password forms; these two pages are the only ones open to signed-out users. |
| app/api/desk/route.ts | changed | Requires a verified user for every action; requires a supervisor for approval actions and records the supervisor's identity. |
| app/components/site-nav.tsx | changed | Shows who is signed in and a sign-out control. |
| app/layout.tsx | changed | Shows the signed-in identity on protected pages. |
| .env.example | changed | Add `SUPERVISOR_EMAILS=...` next to the Supabase variables from Feature 5. |
| package.json, package-lock.json | changed | Add `@supabase/ssr` alongside `@supabase/supabase-js`; commit both. |
| tests/08-roles.test.ts | new | `canApprove` with listed, unlisted and empty supervisor lists. |
| tests/09-approval.test.ts | new | `approveFamily` rule cases with no database or login. |
| tests/setup.test.ts | unchanged | Keep exactly as it is. |

## 3. Data
- `SUPERVISOR_EMAILS` is a comma-separated environment value parsed in one place into a `string[]`. A listed email is a supervisor; every other signed-in email is a volunteer.
- `families.approved_by` is nullable text, written only when a supervisor approves a review family. It is returned in `getData()` through the optional `Family.approvedBy` field.
- No separate roles table: the role is derived from the email list and the verified user, never from a value supplied by the browser.
- The approver recorded for a flagged action is the signed-in supervisor's own identity from `getUser()`, not a name typed into a form.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `canApprove(email, supervisors)` | signed-in email + configured list | boolean | F6-R3, F6-R4, F6-R5 |
| `approveFamily(cnic, supervisor)` | CNIC + supervisor identity | existing `Result` shape; sets `eligible` and `approvedBy` | F6-R4 |
| `getUser()` | none | verified user or null | F6-R1, F6-R6 |
| `updateSession(request)` | request | response with refreshed cookies or redirect | F6-R1 |
| auth route handlers | email + password | session cookie; clear cookie on sign-out | F6-R2 |
| protected action wrapper | action + payload | result; refuses signed-out users and volunteers | F6-R1, F6-R6 |

- Security checks use `supabase.auth.getUser()` only. `getSession()` may be used for display but never for an authorization decision, because it reads the cookie without verifying it.
- The proxy redirects before a page renders, but every page and API action still performs its own `getUser()` check.
- `approveFamily` changes `review` to `eligible` and records the approver; it refuses other statuses and an empty supervisor identity without changing the family.
- Adding `approveFamily` and the optional field must not break the existing hidden tests that call the old contract.

## 5. Screens
- `/sign-in` and `/sign-up`: email and password forms with clear error messages.
- All four existing pages require a signed-in user; signed-out visitors are redirected to `/sign-in`.
- The header/nav shows the signed-in email and a sign-out control.
- A supervisor sees an approve control for review families; a volunteer does not. The server still refuses a volunteer who calls the action directly.
- Set the site URL and redirect URLs (live Vercel link and `http://localhost:3000`) in the auth provider so sign-in and email links work on the live site.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| listed supervisor email returns true; unlisted email returns false | F6-R3-a, F6-R3-b | tests/08-roles.test.ts |
| empty supervisor list returns false for everyone | F6 edge case | tests/08-roles.test.ts |
| approving a review family sets eligible and records the supervisor | F6-R4-a | tests/09-approval.test.ts |
| approving a non-review family or with no supervisor is refused and changes nothing | F6-R4, F6-R6 | tests/09-approval.test.ts |
| all earlier rules tests still pass with no database or login | F6-R8 | tests/01–07, tests/setup.test.ts |
| signed-out user is redirected; volunteer direct server call refused; supervisor approved | F6-R1, F6-R4, F6-R5, F6-R6 | manual check on the live link |

## 7. Risks
- Check the current official Supabase SSR guide before coding; library APIs may differ from older examples. In this project `proxy.ts` is the current file convention.
- Never import the server client or `lib/db.ts` into a `"use client"` file, and never put the secret key in a `NEXT_PUBLIC_` name.
- `proxy` runs before render; its matcher must exclude static assets, and it must let `/sign-in` and `/sign-up` through.
- The proxy refreshes cookies, so it must write refreshed cookies back to the response or sessions will expire early.
- Authorization always uses `getUser()`, not `getSession()`.
- Mirror the Supabase and `SUPERVISOR_EMAILS` variables in Vercel and redeploy; keep `.env.local` out of Git.
- Email confirmation can block bootcamp sign-ins. Turn it off for the bootcamp, or explain that users must click the confirmation link.
- Adding a `RationDesk` method and an optional `Family` field must remain backward compatible with the tested contract.
- A paused free project still applies in this feature; restore before testing auth on the live link.
