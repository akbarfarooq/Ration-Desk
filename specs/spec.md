# Product: Ration Desk

## Product overview
Ration Desk is a simple web app for a welfare desk in Karachi that provides free monthly ration to families in need. It replaces the desk's paper register and informal WhatsApp-based tracking with a shared way for volunteers to register families, track ration stock, record distributions, and review monthly results.

Volunteers use the app during registration and distribution. Supervisors check difficult eligibility cases. The app should help prevent duplicate monthly collections, make stock shortages visible, and show how many families received help. Personal details must be handled carefully: only fictional names, CNICs, and phone numbers may be used in sample data, and a full CNIC must never be shown on screen.

The client has requested these features in this order:
1. **Families:** register family details, validate them, and determine eligibility.
2. **Stock:** record incoming stock and show low-stock warnings.
3. **Distribution Day:** issue the correct package to eligible families, once per month, while checking and reducing stock.
4. **Monthly Report:** summarize distributions and stock usage, list eligible families not served, and allow CSV download.

The overall version does not include editing or deleting families, SMS or WhatsApp messages, or printing. This document contains the product overview and the detailed specification for Feature 01 only. Later features will be specified separately.

# Spec: 01 Families

- Feature: 01 Families
- Status: Draft
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers need to register each family with accurate identifying and household information. The app must validate those details and calculate an eligibility status so ration decisions follow the same income-per-person rules for every family.

## 2. User stories
- As a volunteer, I want to register a family's head, CNIC, phone, area, family size, and monthly income, so that the welfare desk has a reliable record.
- As a volunteer, I want invalid or duplicate registrations to be rejected with a clear explanation, so that incorrect records are not saved.
- As a volunteer, I want the app to calculate and show a family's eligibility status, so that I know whether the family qualifies or needs supervisor review.
- As a family member, I want my full CNIC kept off the screen, so that my personal information is protected.
- As a supervisor, I want families in the review income range to be identifiable, so that I can check difficult cases.

## 3. Rules
<!-- Use the numbers from CLIENT-BRIEF.md. Write each rule in your own words. -->
- R1: A family registration must include the name of the head of the family.
- R2: The CNIC must contain exactly five digits, a dash, seven digits, a dash, and one digit; for example, `42101-1234567-1`.
- R3: The phone number must contain exactly 11 digits and start with `03`; for example, `03001234567`.
- R4: The family's area must be one of Naya Nazimabad, Orangi, Korangi, Lyari, or Malir.
- R5: The number of family members must be a whole number from 1 to 20 inclusive.
- R6: The family's total monthly income must be a whole number of rupees.
- R7: A CNIC already registered for a family cannot be registered again.
- R8: Calculate income per person by dividing the family's total monthly income by the number of members. A result up to and including Rs 8,000 is `eligible`; above Rs 8,000 and up to and including Rs 12,000 is `review` and cannot receive ration yet; above Rs 12,000 is `not eligible`.
- R9: Never show a full CNIC on screen. Show the first five digits and final digit, with the seven middle digits masked; for example, `42101-*******-1`.
- R10: If any registration detail is invalid, or the CNIC is already registered, save nothing and show a clear message explaining the problem.

## 4. Acceptance criteria
<!-- At least one for every rule. Use Given / When / Then with real numbers. Each one becomes a test. -->
- R1-a: Given a registration with the head's name `Amina Khan`, when it is submitted with otherwise valid details, then the name is saved; when the name is missing, then registration is rejected and no family is saved.
- R2-a: Given CNIC `42101-1234567-1`, when registration is submitted, then the CNIC passes format validation; given `4210-1234567-1` or `42101-123456-1`, then registration is rejected without saving a family.
- R3-a: Given phone `03001234567`, when registration is submitted, then the phone passes validation; given `0312345678` or `04001234567`, then registration is rejected without saving a family.
- R4-a: Given area `Orangi`, when registration is submitted, then the area passes validation; given area `Gulshan`, then registration is rejected without saving a family.
- R5-a: Given family size 1 or 20, when registration is submitted, then the size passes validation; given size 0, 21, or 2.5, then registration is rejected without saving a family.
- R6-a: Given monthly income Rs 25,000, when registration is submitted, then the income passes whole-rupee validation; given a fractional or negative amount, then registration is rejected without saving a family.
- R7-a: Given CNIC `42101-1234567-1` is already registered, when another registration uses the same CNIC, then it is rejected, the original family remains unchanged, and no duplicate is saved.
- R8-a: Given a family of 4 members with monthly income Rs 32,000, when status is calculated, then it is `eligible`; with income Rs 32,004, then it is `review`; with income Rs 48,000, then it is `review`; with income Rs 48,004, then it is `not eligible`.
- R9-a: Given a saved family with CNIC `42101-1234567-1`, when the CNIC is displayed anywhere on screen, then it appears as `42101-*******-1` and the full CNIC is not visible.
- R10-a: Given a registration with an invalid field or duplicate CNIC, when it is submitted, then no family data is saved and the volunteer sees a clear message identifying the reason for rejection.

## 5. Edge cases
<!-- Unusual inputs or situations, and what should happen. -->
- Values at the eligibility boundaries must use the exact inclusive ranges: Rs 8,000 per person is eligible, and Rs 12,000 per person is review.
- Family size 1 and 20 are valid boundary values; 0 and 21 are invalid.
- The same CNIC must be rejected even if the other submitted family details differ.
- If multiple fields are invalid, registration must still save nothing and the volunteer must receive a clear validation message.
- A family income that does not divide evenly by the number of members must still be classified using its exact income-per-person value; for example, Rs 32,004 divided among 4 members is Rs 8,001 per person and is `review`.
- CNIC masking must apply anywhere a family CNIC appears on screen, not only in the registration confirmation.

## 6. Not included
- Adding stock or deciding the low-stock warning threshold (Feature 02).
- Distributing ration, checking monthly collection history, or issuing slip numbers (Feature 03).
- Monthly reports or CSV downloads (Feature 04).
- Editing or deleting a registered family.
- SMS or WhatsApp messages and printing.
- Deciding how a supervisor approves or rejects a family in `review`; this workflow needs client clarification.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| If a family's area is not one of the five listed, should registration be refused, or can the client add areas? | Pending |
| When a supervisor checks a family marked `review`, should they be able to approve or reject the family in the app? | Pending |

## 8. Change log
- v1 (2026-12-14): Added the overall product overview and drafted the detailed Feature 01 specification from client brief rules R1-R10.
