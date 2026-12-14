import { describe, expect, it } from "vitest";
import { AREAS, createRationDesk, ITEMS, type RationDesk } from "../lib/ration-desk";

function stockedDesk(): RationDesk {
  const desk = createRationDesk();
  for (const item of ITEMS) {
    expect(desk.addStock(item, 100).ok).toBe(true);
  }
  return desk;
}

type Family = {
  cnic: string;
  members?: number;
  income?: number;
  area?: "Naya Nazimabad" | "Orangi" | "Korangi" | "Lyari" | "Malir";
};

function addFamily(desk: RationDesk, family: Family): void {
  const result = desk.registerFamily({
    name: "Ali Khan",
    cnic: family.cnic,
    phone: "03001234567",
    area: family.area ?? "Orangi",
    members: family.members ?? 4,
    income: family.income ?? 32000, // 4 members: 8000 per person, eligible
  });
  expect(result.ok).toBe(true);
}

describe("F4-R22: families served in the selected month", () => {
  it("F4-R22-a counts the successful distributions of that month", () => {
    const desk = stockedDesk();
    addFamily(desk, { cnic: "42101-1234567-1" });
    addFamily(desk, { cnic: "42102-1234567-2" });
    addFamily(desk, { cnic: "42103-1234567-3" });

    expect(desk.distribute("42101-1234567-1", "2026-12-01").ok).toBe(true);
    expect(desk.distribute("42102-1234567-2", "2026-12-20").ok).toBe(true);
    expect(desk.distribute("42103-1234567-3", "2027-01-05").ok).toBe(true);

    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(2);
    expect(desk.getMonthlyReport("2027-01").familiesServed).toBe(1);
  });

  it("excludes failed requests and counts each family once", () => {
    const desk = stockedDesk();
    addFamily(desk, { cnic: "42101-1234567-1" });
    addFamily(desk, { cnic: "42102-1234567-2", members: 3, income: 30000 }); // review

    expect(desk.distribute("42101-1234567-1", "2026-12-01").ok).toBe(true);
    expect(desk.distribute("42101-1234567-1", "2026-12-02").ok).toBe(false);
    expect(desk.distribute("42102-1234567-2", "2026-12-02").ok).toBe(false);
    expect(desk.distribute("42109-9999999-9", "2026-12-02").ok).toBe(false);

    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(1);
  });
});

describe("F4-R23: counts for every area", () => {
  it("F4-R23-a includes zero for areas with no distributions", () => {
    const desk = stockedDesk();
    addFamily(desk, { cnic: "42101-1234567-1", area: "Lyari" });
    addFamily(desk, { cnic: "42102-1234567-2", area: "Lyari" });

    expect(desk.distribute("42101-1234567-1", "2026-12-01").ok).toBe(true);
    expect(desk.distribute("42102-1234567-2", "2026-12-02").ok).toBe(true);

    const report = desk.getMonthlyReport("2026-12");
    expect(report.byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 0,
      Korangi: 0,
      Lyari: 2,
      Malir: 0,
    });
    expect(Object.keys(report.byArea)).toEqual([...AREAS]);
  });
});

describe("F4-R24: stock used in the selected month", () => {
  it("F4-R24-a sums the quantities of every package", () => {
    const desk = stockedDesk();
    addFamily(desk, { cnic: "42101-1234567-1" });
    addFamily(desk, { cnic: "42102-1234567-2" });
    addFamily(desk, { cnic: "42103-1234567-3", members: 5, income: 40000 });

    expect(desk.distribute("42101-1234567-1", "2026-12-01").ok).toBe(true);
    expect(desk.distribute("42102-1234567-2", "2026-12-02").ok).toBe(true);
    expect(desk.distribute("42103-1234567-3", "2026-12-03").ok).toBe(true);

    expect(desk.getMonthlyReport("2026-12").stockUsed).toEqual({
      flour: 40,
      rice: 20,
      sugar: 8,
      oil: 8,
      daal: 8,
    });
  });

  it("excludes distributions from other months", () => {
    const desk = stockedDesk();
    addFamily(desk, { cnic: "42101-1234567-1" });
    expect(desk.distribute("42101-1234567-1", "2027-01-01").ok).toBe(true);
    expect(desk.getMonthlyReport("2026-12").stockUsed.flour).toBe(0);
  });
});

describe("F4-R25: eligible families not served", () => {
  it("F4-R25-a lists current eligible families without a distribution that month", () => {
    const desk = stockedDesk();
    addFamily(desk, { cnic: "42101-1234567-1" }); // served
    addFamily(desk, { cnic: "42102-1234567-2" }); // eligible, not served
    addFamily(desk, { cnic: "42103-1234567-3", members: 3, income: 30000 }); // review
    addFamily(desk, { cnic: "42104-1234567-4", members: 3, income: 39000 }); // not eligible
    addFamily(desk, { cnic: "42105-1234567-5" }); // eligible, not served

    expect(desk.distribute("42101-1234567-1", "2026-12-01").ok).toBe(true);

    expect(desk.getMonthlyReport("2026-12").notServed).toEqual([
      "42102-1234567-2",
      "42105-1234567-5",
    ]);
  });

  it("uses each family's current status and registration order", () => {
    const desk = stockedDesk();
    addFamily(desk, { cnic: "42102-1234567-2" });
    addFamily(desk, { cnic: "42101-1234567-1" });
    expect(desk.getMonthlyReport("2026-12").notServed).toEqual([
      "42102-1234567-2",
      "42101-1234567-1",
    ]);
  });
});

describe("F4 edge cases", () => {
  it("a month with no activity reports zeroes for every area and item", () => {
    const desk = stockedDesk();
    addFamily(desk, { cnic: "42101-1234567-1" });
    expect(desk.distribute("42101-1234567-1", "2026-11-30").ok).toBe(true);

    const report = desk.getMonthlyReport("2027-06");
    expect(report.familiesServed).toBe(0);
    expect(Object.values(report.byArea)).toEqual([0, 0, 0, 0, 0]);
    expect(report.stockUsed).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
    expect(report.notServed).toEqual(["42101-1234567-1"]);
  });

  it("a new desk returns every area and item with zero values", () => {
    const report = createRationDesk().getMonthlyReport("2026-12");
    expect(Object.keys(report.byArea)).toEqual([...AREAS]);
    expect(Object.keys(report.stockUsed)).toEqual([...ITEMS]);
    expect(report.notServed).toEqual([]);
  });
});
