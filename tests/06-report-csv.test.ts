import { describe, expect, it } from "vitest";
import { createRationDesk, ITEMS, type MonthlyReport } from "../lib/ration-desk";
import { createMonthlyReportCsv } from "../lib/report-csv";

function sampleReport(overrides: Partial<MonthlyReport> = {}): MonthlyReport {
  return {
    familiesServed: 2,
    byArea: { "Naya Nazimabad": 0, Orangi: 1, Korangi: 0, Lyari: 1, Malir: 0 },
    stockUsed: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
    notServed: ["42101-1234567-1"],
    ...overrides,
  };
}

describe("F4-R26: CSV download content", () => {
  it("F4-R26-a contains the total, every area, every item and the not-served list", () => {
    const csv = createMonthlyReportCsv(sampleReport());
    const lines = csv.split("\r\n");

    expect(lines).toContain("Families served,2");
    expect(lines).toContain("Naya Nazimabad,0");
    expect(lines).toContain("Orangi,1");
    expect(lines).toContain("Korangi,0");
    expect(lines).toContain("Lyari,1");
    expect(lines).toContain("Malir,0");
    for (const item of ITEMS) expect(csv).toContain(item);
    expect(lines).toContain("flour,20");
    expect(lines).toContain("rice,10");
    expect(lines).toContain("sugar,4");
    expect(lines).toContain("oil,4");
    expect(lines).toContain("daal,4");
    expect(csv).toContain("42101-*******-1");
  });

  it("shows zero values and an empty not-served list for a quiet month", () => {
    const csv = createMonthlyReportCsv(
      sampleReport({
        familiesServed: 0,
        byArea: { "Naya Nazimabad": 0, Orangi: 0, Korangi: 0, Lyari: 0, Malir: 0 },
        stockUsed: { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 },
        notServed: [],
      }),
    );
    expect(csv).toContain("Families served,0");
    expect(csv).toContain("Malir,0");
    expect(csv).toContain("oil,0");
  });
});

describe("CSV masking and escaping", () => {
  it("masks CNICs and never writes a full one", () => {
    const csv = createMonthlyReportCsv(
      sampleReport({ notServed: ["42101-1234567-1", "42102-7654321-2"] }),
    );
    expect(csv).toContain("42101-*******-1");
    expect(csv).toContain("42102-*******-2");
    expect(csv).not.toContain("42101-1234567-1");
    expect(csv).not.toContain("42102-7654321-2");
  });

  it("quotes fields that contain a comma, a quote or a line break", () => {
    const csv = createMonthlyReportCsv(
      sampleReport({ notServed: ['42101-1234567-1, "flat"', "line\nbreak"] }),
    );
    expect(csv).toContain('"42101-1234567-1, ""flat"""');
    expect(csv).toContain('"line\nbreak"');
  });

  it("builds the CSV from real distribution history", () => {
    const desk = createRationDesk();
    for (const item of ITEMS) expect(desk.addStock(item, 20).ok).toBe(true);
    expect(
      desk.registerFamily({
        name: "Ali Khan",
        cnic: "42101-1234567-1",
        phone: "03001234567",
        area: "Orangi",
        members: 4,
        income: 32000,
      }).ok,
    ).toBe(true);
    expect(desk.distribute("42101-1234567-1", "2026-12-14").ok).toBe(true);

    const csv = createMonthlyReportCsv(desk.getMonthlyReport("2026-12"));
    expect(csv).toContain("Families served,1");
    expect(csv).toContain("flour,10");
    expect(csv).not.toContain("42101-1234567-1");
  });
});
