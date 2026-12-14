# Spec: Ration Desk

- Feature: 01 Families (Feature 1 of 4)
- Status: Done
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->
<!-- This file holds all features. Features 2 to 6 are appended below. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers register families at the desk instead of writing them in a paper register. Every family needs one clean record, the same CNIC must not be entered twice, and eligibility must be decided the same way every time. A volunteer also needs to see the CNIC masked so a family's full identity number is not exposed on screen.

## 2. User stories
- As a volunteer, I want to register a family with their details, so that we have a record of who needs ration.
- As a volunteer, I want the CNIC shown only in masked form, so that I do not expose a family's full identity number on screen.
- As a volunteer, I want to see the eligibility result immediately after registration, so that I know whether to give ration or send the case to a supervisor for review.
- As a volunteer, I want a clear message when something is wrong, so that I can fix the entry without creating a bad record.

## 3. Rules
- R1: Every family needs the name of the head of the family. The name must contain only letters and spaces, with at least 3 letters (spaces are not counted). Numbers and symbols are not allowed.
- R2: CNIC must look like 42101-1234567-1: 5 digits, a dash, 7 digits, a dash, then 1 digit.
- R3: Phone must be exactly 11 digits and start with 03, like 03001234567.
- R4: Area must be one of: Naya Nazimabad, Orangi, Korangi, Lyari, Malir.
- R5: Family members must be a whole number from 1 to 20.
- R6: Monthly income of the whole family must be a whole number of rupees, 0 or more, with no upper limit.
- R7: The same CNIC cannot be registered twice. A second registration with that CNIC is refused with the message "CNIC already registered".
- R8: Eligibility is decided by income per person (monthly income divided by family members): up to Rs 8,000 per person is eligible; more than Rs 8,000 and up to Rs 12,000 is review (a supervisor must check; no ration yet); more than Rs 12,000 is not eligible. The result is shown immediately after registration.
- R9: Never show the full CNIC on screen. Show it like 42101-*******-1, with the 7 middle digits replaced by 7 asterisks.
- R10: If anything is wrong with a registration, save nothing and show a clear message.
- R11: The phone field accepts digits only, with no dashes or other characters, and stops after 11 digits so the volunteer cannot type more than 11.
- R12: The family members field offers only the whole numbers 1 to 20. A number above 20 cannot be chosen.
- R13: The CNIC field holds 13 digits split 5-7-1 with two dashes. The first dash is written automatically once 5 digits have been typed, and the second dash is written automatically once 12 digits have been typed, just before the last digit. Entry stops after 13 digits.

## 4. Acceptance criteria
- R1-a: Given the head name "Ali", when the family is registered, then it is accepted (3 letters).
- R1-b: Given the head name "Al", when the family is registered, then it is refused (fewer than 3 letters).
- R1-c: Given the head name "Ali Khan", when the family is registered, then it is accepted (letters and spaces, 7 letters).
- R1-d: Given the head name "Ali123", when the family is registered, then it is refused (numbers are not allowed).
- R2-a: Given the CNIC 42101-1234567-1, when the family is registered, then it is accepted.
- R2-b: Given the CNIC 42101-123456-1, when the family is registered, then it is refused (only 6 middle digits).
- R3-a: Given the phone 03001234567, when the family is registered, then it is accepted.
- R3-b: Given the phone 0301234567, when the family is registered, then it is refused (only 10 digits).
- R3-c: Given the phone 04001234567, when the family is registered, then it is refused (does not start with 03).
- R4-a: Given the area "Orangi", when the family is registered, then it is accepted.
- R4-b: Given the area "Gulshan", when the family is registered, then it is refused.
- R5-a: Given 1 member or 20 members, when the family is registered, then it is accepted.
- R5-b: Given 0 members or 21 members, when the family is registered, then it is refused.
- R5-c: Given 2.5 members, when the family is registered, then it is refused (not a whole number).
- R6-a: Given a monthly income of 0 rupees, when the family is registered, then it is accepted.
- R6-b: Given a monthly income of -1 rupees, when the family is registered, then it is refused.
- R6-c: Given a monthly income of 12.5 rupees, when the family is registered, then it is refused (not a whole number).
- R7-a: Given CNIC 42101-1234567-1 has not been registered, when a family with it is registered, then it is accepted.
- R7-b: Given CNIC 42101-1234567-1 is already registered, when another family with it is registered, then it is refused with "CNIC already registered" and no second record is saved.
- R8-a: Given income 24000 and 3 members, when eligibility is checked, then income per person is 8000 and the result is eligible.
- R8-b: Given income 30000 and 3 members, when eligibility is checked, then income per person is 10000 and the result is review.
- R8-c: Given income 36000 and 3 members, when eligibility is checked, then income per person is 12000 and the result is review.
- R8-d: Given income 39000 and 3 members, when eligibility is checked, then income per person is 13000 and the result is not eligible.
- R9-a: Given the CNIC 42101-1234567-1, when the family is shown on screen, then it is displayed as 42101-*******-1.
- R10-a: Given 0 members and all other fields valid, when the family is submitted, then nothing is saved and a clear message is shown.
- R11-a: Given the phone field is empty, when the volunteer types digits, then only digits appear and entry stops after 11 digits.
- R11-b: Given the volunteer types a dash or any symbol in the phone field, when the field updates, then the symbol is not accepted.
- R12-a: Given the members field is opened, when the volunteer looks at the choices, then the only choices are the whole numbers 1 to 20.
- R12-b: Given 20 is the largest choice, when the volunteer tries to choose a number above 20, then no such choice exists.
- R13-a: Given the volunteer has typed 40001, when they type the next digit, then the field shows a dash after the first 5 digits before that digit.
- R13-b: Given the volunteer has typed 12 digits (5 then 7), when they type the last digit, then a second dash appears automatically before it, for example 40001-4343124-1.
- R13-c: Given 13 digits have been entered, when the volunteer types another digit, then it is not added.

## 5. Edge cases
- An empty name or a name with only spaces: refused.
- A name with a digit or symbol, such as "Ali-Khan": refused.
- More than one space between parts of a name, such as "Ali  Khan": accepted (spaces are not counted as letters).
- A CNIC with spaces around the dashes: refused; the format must be exact.
- A duplicate CNIC with completely different other details: still refused.
- Income of 8000 with 1 member: eligible (the boundary is included).
- Income of 12001 with 1 member: not eligible (just above the review limit).
- Income of 0 with 20 members: eligible.
- A phone number that starts with 03 but has letters in it: refused.
- A phone number typed with a dash, such as 0300-1234567: the dash is not accepted and only the 11 digits remain.
- A CNIC pasted without dashes: the two dashes are inserted automatically at positions 5 and 12.
- A 14th digit typed into the CNIC field, or a 12th digit typed into the phone field: not added.
- Area written in a different case, such as "orangi": refused (the name must match the list exactly).

## 6. Not included
- Deleting or editing families.
- Checking CNICs against any outside record.
- Photos, documents, or ID scans.
- SMS or WhatsApp messages.
- Stock, distribution day and monthly report (Features 2, 3 and 4).

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What counts as a valid head-of-family name? | Letters and spaces only; at least 3 letters (spaces not counted). Numbers and symbols rejected. |
| Is a monthly income of 0 rupees allowed, and is there a maximum? | Yes, 0 is allowed and there is no upper limit. |
| Should the eligibility result be shown right after registration? | Yes, show eligible, review or not eligible immediately. |
| Do spaces count towards the minimum name length, and are digits/symbols rejected? | Spaces are allowed but not counted; count at least 3 letters and reject digits and symbols. |
| What message should appear when a CNIC is registered twice? | "CNIC already registered". |
| Should the phone field allow dashes and more than 11 digits? | No. Digits only, no dashes, and typing stops at 11 digits. |
| How should the members field prevent a value above 20? | Offer only the whole numbers 1 to 20 in a dropdown. |
| How should dashes be entered in the CNIC? | Automatically: after the first 5 digits and again after the next 7 digits, before the last digit. |

## 8. Change log
- v1 (2026-12-14): first version, covering Feature 1 (Families).
- v2 (2026-12-14): input behaviour added — phone digits only with an 11-digit limit, members dropdown 1–20, automatic CNIC dashes after 5 and 12 digits.




# Spec: 02 Stock

- Feature: 02 Stock (Feature 2 of 4)
- Status: Done
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->
<!-- F2-R11 to F2-R15 map to R11 to R15 in CLIENT-BRIEF.md. The F2 prefix is needed because Feature 1 already uses R11 to R13 in this same file. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers need to know how much ration is available and record supplies when they arrive. The app must show stock in the right units, help volunteers notice low supplies, and prevent stock quantities from going below zero.

## 2. User stories
- As a volunteer, I want to see the current quantity of each ration item, so that I know what is available at the desk.
- As a volunteer, I want to record received stock, so that the stock count stays up to date.
- As a volunteer, I want a warning when an item is running low, so that we can notice shortages before distribution.
- As a volunteer, I want to know the package quantities for small and large families, so that the correct ration can be prepared.

## 3. Rules
- F2-R11: Track flour in kilograms, rice in kilograms, sugar in kilograms, oil in litres, and daal in kilograms. The starting quantity for each item is zero.
- F2-R12: A volunteer may add stock only for one of the five tracked items, and the added quantity must be a whole number greater than zero.
- F2-R13: The package for a family of 1 to 4 members contains 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, and 2 kg daal. The package for a family of 5 or more contains 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, and 4 kg daal.
- F2-R14: Show a low-stock warning when an item's quantity is below the amount needed for a Large package: less than 20 kg flour, less than 10 kg rice, less than 4 kg sugar, less than 4 litres oil, or less than 4 kg daal. An item exactly at the Large-package amount is not low.
- F2-R15: Stock quantities must never be negative. Any reduction that would make an item's quantity negative must be refused and must leave every item's stock unchanged. Feature 3 uses this guard when it issues ration; Feature 2 only provides the guard.

## 4. Acceptance criteria
- F2-R11-a: Given a new desk, when stock is viewed, then flour is 0 kg, rice is 0 kg, sugar is 0 kg, oil is 0 litres, and daal is 0 kg.
- F2-R12-a: Given flour has 0 kg, when a volunteer adds 5 kg, then flour has 5 kg and the other item quantities remain unchanged.
- F2-R12-b: Given a valid item, when a volunteer attempts to add 0, a negative quantity, or a fractional quantity, then the addition is refused and no stock quantity changes.
- F2-R12-c: Given an item name that is not flour, rice, sugar, oil, or daal, when a volunteer attempts to add stock, then the addition is refused and all stock quantities remain unchanged.
- F2-R13-a: Given a family of 4 members, when the required package is determined, then it contains 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, and 2 kg daal.
- F2-R13-b: Given a family of 5 members, when the required package is determined, then it contains 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, and 4 kg daal.
- F2-R14-a: Given flour has 19 kg, when stock is viewed, then a low-stock warning is shown for flour.
- F2-R14-b: Given flour has 20 kg, when stock is viewed, then no low-stock warning is shown for flour.
- F2-R14-c: Given rice has 9 kg, sugar has 4 kg, oil has 3 litres, and daal has 4 kg, when stock is viewed, then warnings are shown for rice and oil only.
- F2-R15-a: Given an item has 2 units in stock, when a reduction of 3 units is requested, then it is refused, that item still has 2, and no other item changes.

## 5. Edge cases
- Every tracked item must be shown even when its stock is zero; a zero quantity is low for every item.
- Quantities for different items must remain independent; adding flour must not change rice, sugar, oil, or daal.
- The package boundary is exact: 4 members receive the Small package, and 5 members receive the Large package.
- An invalid item or quantity must not partially change the stock record.
- A reduction must check all required items before changing any quantity; it must not leave some items reduced if another item is insufficient.
- The low-stock warning uses the Large-package amounts; being short of a Small package alone does not raise a Feature 2 warning.

## 6. Not included
- Registering or editing family details (Feature 01).
- Issuing ration, checking whether a family has already received a package, or creating slip numbers (Feature 03).
- Comparing stock with a family's package and refusing a whole ration package (Feature 03).
- Monthly usage reports or CSV downloads (Feature 04).

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What counts as "running low" for the warning? | Below the Large-package amount for that item: flour under 20 kg, rice under 10 kg, sugar under 4 kg, oil under 4 litres, daal under 4 kg. |
| Should Feature 2 refuse a whole ration package when an item is short? | No. Feature 2 tracks stock and shows warnings only; refusing a package is Feature 3. |
| How should rule IDs be written when all features share one file? | Prefix Feature 2 rules with F2-, keeping the brief numbers F2-R11 to F2-R15. |
| How should the never-negative rule be handled in Feature 2? | Provide a guarded stock-reduction helper that refuses any reduction below zero; Feature 3 will use it when issuing ration. |

## 8. Change log
- v1 (2026-12-14): Drafted Feature 02 from client brief rules R11-R15; recorded the low-stock threshold as an open question.
- v2 (2026-12-14): Clarified that low-stock warnings are based on the requested family package; any shortage refuses the full distribution without changing stock.
- v3 (2026-12-14): Resolved review questions — prefixed rule IDs with F2-, defined low stock as below the Large-package amount, limited Feature 2 to stock tracking and warning helpers, and added a guarded reduction helper for the never-negative rule.

# Spec: 03 Distribution Day

- Feature: 03 Distribution Day (Feature 3 of 4)
- Status: Done
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers need to issue the right monthly ration package to registered families who qualify. The app must prevent repeat collections, refuse ineligible or unregistered families, and protect stock by refusing a package if any required item is unavailable.

## 2. User stories
- As a volunteer, I want to look up a family by CNIC and see whether it can receive ration, so that only registered eligible families are served.
- As a volunteer, I want the app to prevent a family receiving ration twice in one month, so that distribution is fair.
- As a volunteer, I want the correct package issued for the family's size, so that each family receives the right quantities.
- As a volunteer, I want an insufficient-stock warning before a package is issued, so that stock is not partially or incorrectly deducted.
- As a volunteer, I want a slip number for each successful distribution, so that the handout has a record.

## 3. Rules
- F3-R16: Only a family whose status is `eligible` may receive ration. Refuse families with `review` or `not_eligible` status and show a clear reason.
- F3-R17: Refuse a ration request when the supplied CNIC does not belong to a registered family.
- F3-R18: A family may receive ration only once in the applicable calendar month. The month comes from the date the volunteer enters, in YYYY-MM-DD format; its YYYY-MM part is the month. A date-only value needs no time-zone conversion.
- F3-R19: Use the package for the family's size: Small for 1–4 members and Large for 5 or more. If stock is insufficient for even one item in that package, refuse the entire distribution, name every insufficient item, and change no stock.
- F3-R20: On a successful distribution, subtract the exact package quantities from stock.
- F3-R21: Assign a slip number to every successful ration distribution. The slip number is six digits, zero-padded, starting at 000001 and increasing by one for each success. It never resets, including after data is saved and reloaded.

## 4. Acceptance criteria
- F3-R16-a: Given a registered family with status `eligible` and sufficient stock, when distribution is requested, then it may proceed; given status `review` or `not_eligible`, then it is refused with a clear message and stock remains unchanged.
- F3-R17-a: Given CNIC `42101-1234567-1` is not registered, when ration is requested with it, then distribution is refused with a clear message and stock remains unchanged.
- F3-R18-a: Given a family received ration with the date 2026-12-14, when a second request for that family is made with the date 2026-12-31, then it is refused and stock remains unchanged.
- F3-R18-b: Given that family's last distribution was in 2026-12, when a request is made with the date 2027-01-01, then it is accepted because the month is 2027-01.
- F3-R19-a: Given a family of 4 requires the Small package, when flour stock is 9 kg instead of the required 10 kg, then distribution is refused, an insufficient-stock warning is shown, and the quantities of all five items remain unchanged.
- F3-R19-b: Given a family of 5 requires the Large package and flour is 19 kg and rice is 9 kg, when distribution is requested, then it is refused, both flour and rice are named as insufficient, and no stock quantity changes.
- F3-R20-a: Given a family of 4 and enough stock for a Small package, when distribution succeeds, then stock decreases by 10 kg flour, 5 kg rice, 2 kg sugar, 2 litres oil, and 2 kg daal.
- F3-R20-b: Given a family of 5 and enough stock for a Large package, when distribution succeeds, then stock decreases by 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, and 4 kg daal.
- F3-R21-a: Given a desk with no previous distribution, when its first distribution succeeds, then the slip number is 000001.
- F3-R21-b: Given a desk whose last slip was 000009, when the next distribution succeeds, then the slip number is 000010.
- F3-R21-c: Given saved data from an earlier session, when the next distribution succeeds, then numbering continues from the last slip and does not reset.

## 5. Edge cases
- A failed request for any reason must not reduce stock or create a successful distribution record.
- A family with enough stock for some items but not all must receive none of the package; every item's quantity must remain unchanged.
- A family served on 2026-12-31 may be served again with the date 2027-01-01; the month is taken from the entered date.
- A family with `review` status must not receive ration until its eligibility status is changed through a client-approved process; that process is not specified here.
- If two requests are made for the same family in the same month, only the first successful distribution may proceed.
- Each successful distribution must reduce stock by the package assigned to the family's member count, not by a volunteer-entered amount.

## 6. Not included
- Registering, editing, or deleting families (Feature 01).
- Adding incoming stock or setting the low-stock thresholds (Feature 02).
- Monthly reports or CSV downloads (Feature 04).
- Defining the supervisor's approval/rejection workflow for families in `review`.
- Printing or sending distribution slips by SMS/WhatsApp.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Which date determines the distribution month: the date entered by the volunteer or the current date? Should the desk use Karachi local time? | Use the date entered by the volunteer. It is a date-only value in `YYYY-MM-DD` format; use its `YYYY-MM` portion without time-zone conversion. |
| What format should the slip number use, and should numbering reset each month or continue? | Use a six-digit sequential number starting at `000001`; it never resets. |

## 8. Change log
- v1 (2026-12-14): Drafted Feature 03 from client brief rules R16-R21; recorded the distribution date and slip-number details as open questions.
- v2 (2026-12-14): Recorded the client's decisions for distribution date handling and continuous six-digit slip numbering.

# Spec: 04 Monthly Report

- Feature: 04 Monthly Report (Feature 4 of 4)
- Status: Done
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers and supervisors need a reliable summary of the welfare desk's work for a selected month. The report must show how many families received ration, where they live, what stock was used, and which eligible families were not served; it must also be downloadable as CSV.

## 2. User stories
- As a supervisor, I want to see the total number of families served in a month, so that I can understand the desk's reach.
- As a supervisor, I want to see the number served in every area, including areas with no distributions, so that I can compare service across the desk's coverage.
- As a volunteer or supervisor, I want to see the quantity of each ration item used, so that monthly stock usage is clear.
- As a volunteer or supervisor, I want to see eligible families who did not receive ration, so that follow-up needs can be identified.
- As a volunteer or supervisor, I want to download the monthly report as CSV, so that I can save or share the summary.

## 3. Rules
- F4-R22: For a selected calendar month, show the number of families who successfully received ration.
- F4-R23: Show the number of served families in each of Naya Nazimabad, Orangi, Korangi, Lyari, and Malir. Include every area even when its count is zero.
- F4-R24: For the selected month, show the total quantity used for each of flour, rice, sugar, oil, and daal.
- F4-R25: List registered families whose current status is eligible and who did not receive ration in the selected month.
- F4-R26: Allow the selected month's report to be downloaded as a CSV file containing the report information.

## 4. Acceptance criteria
- F4-R22-a: Given 3 successful distributions in the selected month, when the report is generated, then it shows 3 families served.
- F4-R23-a: Given no family from Malir and 2 families from Lyari were served, when the report is generated, then it shows Malir: 0 and Lyari: 2, and also shows a count for Naya Nazimabad, Orangi, and Korangi.
- F4-R24-a: Given two Small packages were distributed in the selected month, when the report is generated, then it shows 20 kg flour, 10 kg rice, 4 kg sugar, 4 litres oil, and 4 kg daal used.
- F4-R25-a: Given a registered family whose current status is eligible and who has no successful distribution in the selected month, when the report is generated, then that family appears in the not-served list.
- F4-R26-a: Given a monthly report has been generated, when the volunteer downloads it as CSV, then it contains the total served count, counts for all five areas including zero counts, usage for all five stock items, and the not-served family list.

## 5. Edge cases
- A month with no distributions must still show zero families served, zero for every area, and zero usage for every item.
- Failed or refused distribution requests must not count as served and must not contribute to stock usage.
- A successful distribution must be counted only in the month determined by the confirmed distribution-date rule in Feature 03.
- Each served family must be counted once in the selected month.
- The not-served list must contain eligible families only; review and not-eligible families are excluded.
- Any family information shown in the report or CSV must respect the requirement never to show a full CNIC on screen.

## 6. Not included
- Registering families, adding stock, or distributing ration.
- Editing or deleting family records.
- SMS or WhatsApp messages and printing.
- Historical eligibility snapshots for families.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| For a report of a past month, should the not-served list use eligibility at registration or each family's current status? | Include registered families based on their current status; only families currently marked eligible belong in the list. |

## 8. Change log
- v1 (2026-12-14): Drafted Feature 04 from client brief rules R22-R26; recorded the not-served report population as an open question.
- v2 (2026-12-14): Recorded that the not-served list uses each registered family's current eligibility status.


# Spec: 05 Database

- Feature: 05 Database (Feature 5 of 6)
- Status: Draft
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->
<!-- F5- prefix is used because Features 1 to 4 already define R1–R13, F2-, F3- and F4- rules in this same file. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Families, stock and ration records live in one shared database instead of in each browser, so that two laptops opening the live link see the same data and no record is lost when a browser is cleared. Only server-side code may reach the database, and the existing ration rules stay unchanged and testable without it.

## 2. User stories
- As a volunteer on one laptop, I want the families and stock I enter to appear on a second laptop, so that the desk can be used from more than one device.
- As a volunteer, I want my records to survive clearing the browser's data, so that a lost or replaced browser does not lose the desk's work.
- As a volunteer, I want the app to keep the same rules and screen behaviour, so that moving the data does not change how I register families, add stock or issue ration.
- As a supervisor, I want the database to be readable only by the server, so that nobody can bypass the app and read family details directly.

## 3. Rules
- F5-R1: All desk data — families, stock quantities, ration distributions and the last slip number — is saved in a shared database, not in any single browser. Two devices opening the live link see the same data.
- F5-R2: Data stays after the browser's stored data is cleared. The browser is no longer the source of truth for the desk.
- F5-R3: Each kind of data has its own table in the database: families, stock, ration distributions and the last slip number. They are not stored together as one big text field.
- F5-R4: Only server-side code reads or writes the database. Direct reads from a browser are blocked by row-level security with no policies, and the secret database credential is never sent to a browser.
- F5-R5: The SQL that creates the tables is kept in the repository, so the table structure can be recreated.
- F5-R6: All ration rules remain together in the existing rules module. Database access lives in a separate server-only module. No rule logic moves into the database code.
- F5-R7: The rules stay pure and need no database to test. Every existing test and every hidden test still passes, and the build succeeds.

## 4. Acceptance criteria
- F5-R1-a: Given a family registered on one laptop, when the live link is opened on a second laptop, then that family is shown there too.
- F5-R1-b: Given stock added on one device, when the stock page is opened on another device, then the updated quantities are shown.
- F5-R2-a: Given the browser's stored data has been cleared, when the app is opened again, then families, stock, ration history and the last slip number are still present.
- F5-R3-a: Given the database tables, when they are inspected, then families, stock, ration distributions and the last slip number each have a separate table rather than one text field.
- F5-R4-a: Given the database tables, when a browser tries to read them directly, then the read is refused because row-level security is on and no policies allow it.
- F5-R4-b: Given a loaded page, when its code and settings are inspected, then no secret database credential is exposed to the browser.
- F5-R5-a: Given a fresh database, when the schema SQL from the repository is run, then all required tables are created.
- F5-R6-a: Given the rules module, when its tests run, then they pass without any database connection.
- F5-R7-a: Given the full test suite including the hidden tests, when the project is tested and built, then every check passes.

## 5. Edge cases
- A brand-new database has no families, zero stock, no distributions and no slip number yet; the app still opens normally.
- The database service may pause when unused; after it is restored, the first request may be slow but the data is unchanged.
- Older key names (anon / service_role) work the same as the newer names; the secret key is still treated as server-only.
- Two devices may be open at the same time; both show the same stored data rather than separate browser copies.
- A failed save must not leave a half-written record. Invalid data is still refused by the rules before anything is stored, as in R10.

## 6. Not included
- Changing any of the ration rules from Features 1 to 4.
- Reading or writing the database directly from the browser.
- Hosting a separate backend service; the database is provided by the chosen service.
- Login and roles, which are covered by Feature 6 and require this feature first.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Should both the database feature and the login/roles feature be documented in this spec now? | Yes, both, in order. |
| Should the new features be appended to this single spec file or placed in per-feature folders? | Append to this single spec file, continuing the existing pattern. |
| What rule-ID prefix should the new features use? | F5- for the database feature and F6- for login and roles. |
| Which database plan and region should be used? | Free plan, in a region near Pakistan (for example Singapore). |
| How should browser access to the tables be handled? | Row-level security on every table with no policies; the secret key stays server-side and only server code reaches the tables. |
| What happens to data already stored in a browser before this change? | Open — not specified in the change card; the database may start empty. |

## 8. Change log
- v1 (2026-12-14): Drafted Feature 5 from the Level 2 change card; recorded the client's decisions on scope, spec location, rule IDs and the database/security setup.


# Spec: 06 Login and roles

- Feature: 06 Login and roles (Feature 6 of 6)
- Status: Draft
- Needs: Feature 5 (Database) first.
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Only signed-in people can use the desk, and only a supervisor can approve a family in review or any action that the client marks as needing a supervisor. The server must enforce the role, not just hide buttons, and signed-in people can see who they are.

## 2. User stories
- As a volunteer, I want to sign in with my email and password, so that only desk members use the app.
- As a supervisor, I want to approve a review family so that it becomes eligible, with a record of who approved it.
- As a supervisor, I want to approve actions the client marks as needing a supervisor, with my own name recorded as the approver.
- As a volunteer, I want to be refused if I try to approve something, so that I cannot give ration without permission.
- As any signed-in user, I want the page to show who I am, so that I know which account is active.

## 3. Rules
- F6-R1: Only signed-in users may use the app. Every page except sign-in and sign-up requires a signed-in user; a signed-out user is sent to sign-in.
- F6-R2: Users sign up, sign in and sign out with email and password.
- F6-R3: There are two roles: supervisor and volunteer. A user whose email is listed in the configured supervisor list is a supervisor; everyone else is a volunteer.
- F6-R4: Only a supervisor may approve a family in `review`. Approval changes its status to `eligible` and records who approved it.
- F6-R5: Only a supervisor may approve any action that the client marks as needing supervisor approval. The supervisor's own name is recorded as the approver.
- F6-R6: The server refuses approval attempts from volunteers even if the button is hidden or the server action is called directly. The server verifies the signed-in user rather than trusting a cookie value without checking it.
- F6-R7: A page shows who is signed in.
- F6-R8: The role decision is a small function testable without a database or login, and the family-approval rules are tested the same way.

## 4. Acceptance criteria
- F6-R1-a: Given a signed-out user, when they open any page other than sign-in or sign-up, then they are sent to sign-in.
- F6-R1-b: Given a signed-in user, when they open a page, then the page is shown.
- F6-R2-a: Given a new email and password, when the user signs up and signs in, then they can use the app. For the bootcamp, sign-in works without first confirming an email; if confirmation is enabled, the user must confirm before signing in.
- F6-R2-b: Given a signed-in user, when they sign out, then protected pages send them to sign-in.
- F6-R3-a: Given a supervisor email is in the configured list, when that user signs in, then they have the supervisor role.
- F6-R3-b: Given an email that is not in the list, when that user signs in, then they have the volunteer role.
- F6-R4-a: Given a family with status `review`, when a supervisor approves it, then its status becomes `eligible` and the supervisor's identity is stored with it.
- F6-R4-b: Given a family with status `review`, when a volunteer tries to approve it through the page or by calling the server directly, then it is refused, stays in `review`, and no approver is recorded.
- F6-R5-a: Given an action the client marks as needing a supervisor, when a supervisor approves it, then it is approved and the supervisor's name is recorded.
- F6-R5-b: Given the same action, when a volunteer tries to approve it, then the approval is refused.
- F6-R6-a: Given a request carrying an unverified session value, when it asks the server to approve, then the server refuses because it verifies the signed-in user.
- F6-R7-a: Given a signed-in user, when a page is displayed, then their identity is shown on the page.
- F6-R8-a: Given the role-check function, when it is given a supervisor email and a non-supervisor email, then it returns the correct role decision without a database or login.
- F6-R8-b: Given the family-approval rules, when their tests run, then they pass without a database or login.

## 5. Edge cases
- An empty supervisor list means nobody is a supervisor, so no approvals are possible.
- A volunteer cannot approve just by hiding the UI; a direct server call is still refused.
- An email outside the supervisor list is treated as a volunteer even if it looks similar to a listed email.
- A signed-out user who knows a protected page address is still redirected to sign-in.
- A review family that a volunteer tried to approve keeps its status and has no approver recorded.
- If email confirmation is turned on, a newly signed-up user cannot sign in until the link in their email is used; the live site's address must be configured so those links work.
- The specific actions that need supervisor approval are introduced by later client changes; this feature defines only that a supervisor must approve them and be recorded.

## 6. Not included
- Password reset, changing email, or deleting accounts.
- Sign-in with social accounts or other providers beyond email and password.
- Changing roles or the supervisor list from inside the app.
- Letting a volunteer approve any action, even with a supervisor's permission.
- Defining the full workflow for every future supervisor-only action beyond the general rule in F6-R5.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Should a review family move straight to eligible on approval? | Yes, and the approver is kept. |
| How is a supervisor identified? | By email address in the configured supervisor list; everyone else is a volunteer. |
| Must the server enforce the role, or is hiding the button enough? | The server must refuse a volunteer; hiding a button is not security. |
| Can new users sign in without confirming their email? | For the bootcamp, email confirmation may be turned off; if left on, they must confirm first. |
| Should the role and approval rules need a database or login to test? | No. They are tested as pure rules. |
| What other actions need supervisor approval? | Defined by later client changes; the supervisor's own name is used when approving them. |

## 8. Change log
- v1 (2026-12-14): Drafted Feature 6 from the Level 3 change card; recorded that it depends on the database feature and captured the client's decisions on roles, server enforcement and testing.
