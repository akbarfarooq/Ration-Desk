# Spec: Ration Desk

- Feature: 01 Families (Feature 1 of 4)
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->
<!-- This file holds all features. Features 2 to 4 will be appended below after Feature 1 is checked. -->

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
