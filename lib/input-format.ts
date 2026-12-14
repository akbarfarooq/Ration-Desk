/** Input shaping for the registration form. Pure helpers: no React, no rules, no storage. */

/** The only values the members dropdown offers (R12). */
export const MEMBER_CHOICES: number[] = Array.from({ length: 20 }, (_, index) => index + 1);

const PHONE_MAX_DIGITS = 11;
const CNIC_MAX_DIGITS = 13;

/** Keep digits only and stop after 11, so no dash or extra digit can be entered (R11). */
export function formatPhoneInput(typed: string): string {
  return typed.replace(/\D/g, "").slice(0, PHONE_MAX_DIGITS);
}

/** Group digits as 5-7-1, inserting both dashes automatically (R13). */
export function formatCnicInput(typed: string): string {
  const digits = typed.replace(/\D/g, "").slice(0, CNIC_MAX_DIGITS);

  if (digits.length <= 5) return digits;
  if (digits.length <= 12) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
}
