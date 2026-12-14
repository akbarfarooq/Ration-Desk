import { describe, expect, it } from "vitest";
import { formatCnicInput, formatPhoneInput, MEMBER_CHOICES } from "../lib/input-format";

describe("R11: phone input", () => {
  it("R11-a keeps 11 digits and stops further entry", () => {
    expect(formatPhoneInput("03001234567")).toBe("03001234567");
    expect(formatPhoneInput("030012345678")).toBe("03001234567");
    expect(formatPhoneInput("030012345678901")).toBe("03001234567");
  });

  it("R11-a keeps a short number unchanged", () => {
    expect(formatPhoneInput("030012345")).toBe("030012345");
  });

  it("R11-b removes dashes and other symbols", () => {
    expect(formatPhoneInput("0300-1234567")).toBe("03001234567");
    expect(formatPhoneInput("03 00 abc 1234567")).toBe("03001234567");
  });
});

describe("R12: members choices", () => {
  it("R12-a offers exactly the whole numbers from 1 to 20", () => {
    expect(MEMBER_CHOICES).toEqual(Array.from({ length: 20 }, (_, index) => index + 1));
  });

  it("R12-b has no choice above 20", () => {
    expect(MEMBER_CHOICES).toHaveLength(20);
    expect(Math.max(...MEMBER_CHOICES)).toBe(20);
    expect(MEMBER_CHOICES.every((value) => Number.isInteger(value))).toBe(true);
  });
});

describe("R13: CNIC input", () => {
  it("R13-a adds the first dash after 5 digits", () => {
    expect(formatCnicInput("40001")).toBe("40001");
    expect(formatCnicInput("400014")).toBe("40001-4");
    expect(formatCnicInput("4000143")).toBe("40001-43");
  });

  it("R13-b adds the second dash before the last digit", () => {
    expect(formatCnicInput("400014343124")).toBe("40001-4343124");
    expect(formatCnicInput("4000143431241")).toBe("40001-4343124-1");
  });

  it("R13-c stops after 13 digits", () => {
    expect(formatCnicInput("40001434312419")).toBe("40001-4343124-1");
    expect(formatCnicInput("42101-1234567-1999")).toBe("42101-1234567-1");
  });

  it("formats an unformatted CNIC pasted in one go", () => {
    expect(formatCnicInput("4210112345671")).toBe("42101-1234567-1");
  });

  it("keeps a formatted CNIC unchanged", () => {
    expect(formatCnicInput("42101-1234567-1")).toBe("42101-1234567-1");
  });

  it("handles deleting a digit", () => {
    expect(formatCnicInput("40001-434312")).toBe("40001-434312");
    expect(formatCnicInput("40001-4343124")).toBe("40001-4343124");
  });
});
