import { describe, expect, it } from "vitest";
import { createRationDesk, ITEMS, type Item, type RationDesk } from "../lib/ration-desk";

const SMALL: Record<Item, number> = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const LARGE: Record<Item, number> = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };

function stocked(quantities: Partial<Record<Item, number>>): RationDesk {
  const desk = createRationDesk();
  for (const item of ITEMS) {
    const quantity = quantities[item] ?? 0;
    if (quantity > 0) expect(desk.addStock(item, quantity).ok).toBe(true);
  }
  return desk;
}

function addFamily(
  desk: RationDesk,
  cnic: string,
  members = 4,
  income = 32000,
  area = "Orangi",
): void {
  const result = desk.registerFamily({
    name: "Ali Khan",
    cnic,
    phone: "03001234567",
    area,
    members,
    income,
  });
  expect(result.ok).toBe(true);
}

function hasMessage(result: { ok: boolean; error?: string }): boolean {
  return !result.ok && typeof result.error === "string" && result.error.length > 0;
}

function stockAfterUse(before: Record<Item, number>, used: Record<Item, number>): Record<Item, number> {
  const after = { ...before };
  for (const item of ITEMS) after[item] -= used[item];
  return after;
}

describe("F3-R16, F3-R17: eligible, registered families only", () => {
  it("F3-R16-a serves an eligible family with enough stock", () => {
    const desk = stocked(LARGE);
    addFamily(desk, "42101-1234567-1");
    const before = desk.getStock();

    const result = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.slip).toBe("000001");
      expect(result.package).toEqual(SMALL);
    }
    expect(desk.getStock()).toEqual(stockAfterUse(before, SMALL));
  });

  it("F3-R16-a refuses a review family and changes nothing", () => {
    const desk = stocked(LARGE);
    addFamily(desk, "42101-1234567-1", 3, 30000); // 10000 per person: review
    const before = desk.getStock();

    const result = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(hasMessage(result)).toBe(true);
    expect(desk.getStock()).toEqual(before);
    expect(JSON.stringify(desk.getData())).not.toContain('"distributions":[{"');
  });

  it("F3-R16-a refuses a not-eligible family and changes nothing", () => {
    const desk = stocked(LARGE);
    addFamily(desk, "42101-1234567-1", 3, 39000); // 13000 per person: not eligible
    const before = desk.getStock();

    expect(hasMessage(desk.distribute("42101-1234567-1", "2026-12-14"))).toBe(true);
    expect(desk.getStock()).toEqual(before);
  });

  it("F3-R17-a refuses an unregistered CNIC and changes nothing", () => {
    const desk = stocked(LARGE);
    const before = desk.getStock();

    const result = desk.distribute("42101-9999999-9", "2026-12-14");
    expect(hasMessage(result)).toBe(true);
    expect(desk.getStock()).toEqual(before);
    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(0);
  });
});

describe("F3-R18: one distribution per family per month", () => {
  it("F3-R18-a refuses a second success in the same month", () => {
    const desk = stocked({ flour: 40, rice: 20, sugar: 8, oil: 8, daal: 8 });
    addFamily(desk, "42101-1234567-1");
    expect(desk.distribute("42101-1234567-1", "2026-12-14").ok).toBe(true);
    const before = desk.getStock();

    const second = desk.distribute("42101-1234567-1", "2026-12-31");
    expect(hasMessage(second)).toBe(true);
    expect(desk.getStock()).toEqual(before);
    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(1);
  });

  it("F3-R18-b allows the same family in the next month", () => {
    const desk = stocked({ flour: 40, rice: 20, sugar: 8, oil: 8, daal: 8 });
    addFamily(desk, "42101-1234567-1");
    expect(desk.distribute("42101-1234567-1", "2026-12-31").ok).toBe(true);

    const next = desk.distribute("42101-1234567-1", "2027-01-01");
    expect(next.ok).toBe(true);
    if (next.ok) expect(next.slip).toBe("000002");
  });

  it("rejects a malformed or impossible date without changing state", () => {
    const desk = stocked(LARGE);
    addFamily(desk, "42101-1234567-1");
    const before = desk.getStock();

    for (const date of ["14-12-2026", "2026-13-01", "2026-02-30", "2026-1-1", ""]) {
      expect(hasMessage(desk.distribute("42101-1234567-1", date))).toBe(true);
    }
    expect(desk.getStock()).toEqual(before);
    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(0);
  });
});

describe("F3-R19, F3-R20: packages and atomic stock reduction", () => {
  it("F3-R19-a refuses when flour is one kg short and leaves all stock unchanged", () => {
    const desk = stocked({ flour: 9, rice: 5, sugar: 2, oil: 2, daal: 2 });
    addFamily(desk, "42101-1234567-1"); // 4 members: Small package needs 10 kg flour
    const before = desk.getStock();

    const result = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(hasMessage(result)).toBe(true);
    if (!result.ok) expect(result.error).toContain("flour");
    expect(desk.getStock()).toEqual(before);
  });

  it("F3-R19-b names every insufficient item and changes no stock", () => {
    const desk = stocked({ flour: 19, rice: 9, sugar: 4, oil: 4, daal: 4 });
    addFamily(desk, "42101-1234567-1", 5, 40000); // 5 members: Large package
    const before = desk.getStock();

    const result = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(hasMessage(result)).toBe(true);
    if (!result.ok) {
      expect(result.error).toContain("flour");
      expect(result.error).toContain("rice");
    }
    expect(desk.getStock()).toEqual(before);
  });

  it("F3-R20-a a family of 4 receives the Small package", () => {
    const desk = stocked(LARGE);
    addFamily(desk, "42101-1234567-1", 4, 32000);
    const result = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.package).toEqual(SMALL);
    expect(desk.getStock()).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
  });

  it("F3-R20-b a family of 5 receives the Large package", () => {
    const desk = stocked({ flour: 40, rice: 20, sugar: 8, oil: 8, daal: 8 });
    addFamily(desk, "42101-1234567-1", 5, 40000);
    const result = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.package).toEqual(LARGE);
    expect(desk.getStock()).toEqual({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
  });

  it("uses the family's own package, not a volunteer-entered amount", () => {
    const desk = stocked(LARGE);
    addFamily(desk, "42101-1234567-1", 1, 8000);
    expect(desk.distribute("42101-1234567-1", "2026-12-14").ok).toBe(true);
    expect(desk.getStock()).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
  });
});

describe("F3-R21: slip numbers", () => {
  it("F3-R21-a the first slip is 000001", () => {
    const desk = stocked(LARGE);
    addFamily(desk, "42101-1234567-1");
    const result = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.slip).toBe("000001");
  });

  it("F3-R21-b continues from the last saved slip", () => {
    const desk = stocked({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
    addFamily(desk, "42101-1234567-1");
    const saved = {
      version: 1,
      families: [desk.getFamily("42101-1234567-1")],
      stock: desk.getStock(),
      slips: ["000001", "000002", "000003", "000004", "000005", "000006", "000007", "000008", "000009"],
      distributions: [],
    };
    const next = createRationDesk(saved);
    const result = next.distribute("42101-1234567-1", "2026-12-14");
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.slip).toBe("000010");
  });

  it("F3-R21-c keeps numbering after saving and reloading", () => {
    const first = stocked({ flour: 40, rice: 20, sugar: 8, oil: 8, daal: 8 });
    addFamily(first, "42101-1234567-1");
    addFamily(first, "42102-1234567-2");
    expect(first.distribute("42101-1234567-1", "2026-12-01").ok).toBe(true);

    const second = createRationDesk(first.getData());
    const result = second.distribute("42102-1234567-2", "2026-12-02");
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.slip).toBe("000002");
  });

  it("does not use a slip for a failed request", () => {
    const desk = stocked({ flour: 9, rice: 5, sugar: 2, oil: 2, daal: 2 });
    addFamily(desk, "42101-1234567-1");
    expect(desk.distribute("42101-1234567-1", "2026-12-14").ok).toBe(false);

    const more = stocked({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
    addFamily(more, "42101-1234567-1");
    expect(more.distribute("42101-1234567-1", "2026-12-14").ok).toBe(true);
    const result = more.distribute("42101-1234567-1", "2026-12-15");
    expect(result.ok).toBe(false);
  });
});

describe("F3 saved data", () => {
  it("keeps distribution history, area, date and package after a reload", () => {
    const first = stocked(LARGE);
    addFamily(first, "42101-1234567-1", 4, 32000, "Lyari");
    expect(first.distribute("42101-1234567-1", "2026-12-14").ok).toBe(true);

    const second = createRationDesk(first.getData());
    const report = second.getMonthlyReport("2026-12");
    expect(report.familiesServed).toBe(1);
    expect(report.byArea.Lyari).toBe(1);
    expect(report.stockUsed).toEqual(SMALL);
    expect(report.notServed).toEqual([]);
  });

  it("loads an older snapshot with no history and starts slip numbering at 000001", () => {
    const desk = createRationDesk({
      version: 1,
      families: [
        {
          name: "Ali Khan",
          cnic: "42101-1234567-1",
          phone: "03001234567",
          area: "Orangi",
          members: 4,
          income: 32000,
          status: "eligible",
        },
      ],
      stock: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
      slips: [],
    });
    const result = desk.distribute("42101-1234567-1", "2026-12-14");
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.slip).toBe("000001");
  });

  it("drops malformed saved distribution records", () => {
    const desk = createRationDesk({
      version: 1,
      families: [],
      stock: { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 },
      slips: ["000007"],
      distributions: [
        { cnic: "bad", area: "Orangi", date: "2026-12-14", slip: "000001", package: SMALL },
        { cnic: "42101-1234567-1", area: "Orangi", date: "2026-02-30", slip: "000002", package: SMALL },
      ],
    });
    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(0);
    expect(desk.getMonthlyReport("2026-02").familiesServed).toBe(0);
  });
});
