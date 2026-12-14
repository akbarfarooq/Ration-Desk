import { describe, expect, it } from "vitest";
import { createRationDesk, ITEMS, type Item, type RationDesk } from "../lib/ration-desk";

type Stock = Record<Item, number>;

function deskWith(values: Partial<Stock>): RationDesk {
  const desk = createRationDesk();
  for (const item of ITEMS) {
    const quantity = values[item] ?? 0;
    if (quantity > 0) expect(desk.addStock(item, quantity).ok).toBe(true);
  }
  return desk;
}

function hasMessage(result: { ok: boolean; error?: string }): boolean {
  return !result.ok && typeof result.error === "string" && result.error.length > 0;
}

describe("F2-R11: starting stock and units", () => {
  it("F2-R11-a starts every item at zero", () => {
    expect(createRationDesk().getStock()).toEqual({
      flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0,
    });
  });

  it("shows every item even when its quantity is zero", () => {
    expect(Object.keys(createRationDesk().getStock())).toEqual([...ITEMS]);
  });
});

describe("F2-R12: adding stock", () => {
  it("F2-R12-a adds 5 kg of flour and leaves the other items unchanged", () => {
    const desk = createRationDesk();
    const result = desk.addStock("flour", 5);
    expect(result.ok).toBe(true);
    expect(desk.getStock()).toEqual({ flour: 5, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("keeps item quantities independent", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 10);
    desk.addStock("rice", 3);
    desk.addStock("flour", 2);
    expect(desk.getStock()).toEqual({ flour: 12, rice: 3, sugar: 0, oil: 0, daal: 0 });
  });

  it("F2-R12-b refuses zero, negative and fractional quantities without changes", () => {
    const desk = deskWith({ flour: 4 });
    const before = desk.getStock();
    expect(hasMessage(desk.addStock("flour", 0))).toBe(true);
    expect(hasMessage(desk.addStock("flour", -3))).toBe(true);
    expect(hasMessage(desk.addStock("flour", 2.5))).toBe(true);
    expect(desk.getStock()).toEqual(before);
    expect(JSON.stringify(desk.getData())).toContain('"flour":4');
  });

  it("F2-R12-c refuses an unknown item without changing any stock", () => {
    const desk = deskWith({ rice: 7 });
    const before = desk.getStock();
    expect(hasMessage(desk.addStock("wheat", 5))).toBe(true);
    expect(hasMessage(desk.addStock("Flour", 5))).toBe(true);
    expect(desk.getStock()).toEqual(before);
  });

  it("accepts a large whole quantity", () => {
    const desk = createRationDesk();
    expect(desk.addStock("sugar", 5000).ok).toBe(true);
    expect(desk.getStock().sugar).toBe(5000);
  });
});

describe("F2-R14: low-stock warnings", () => {
  it("warns for every item when a new desk has zero stock", () => {
    expect(createRationDesk().getLowStockItems()).toEqual([...ITEMS]);
  });

  it("warns when flour is below 20 kg", () => {
    expect(deskWith({ flour: 19, rice: 10, sugar: 4, oil: 4, daal: 4 }).getLowStockItems())
      .toEqual(["flour"]);
  });

  it("does not warn when an item is exactly at its Large-package amount", () => {
    expect(deskWith({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 }).getLowStockItems())
      .toEqual([]);
  });

  it("does not warn when every item is above its amount", () => {
    expect(deskWith({ flour: 21, rice: 11, sugar: 5, oil: 5, daal: 5 }).getLowStockItems())
      .toEqual([]);
  });

  it("warns for each short item independently", () => {
    const desk = deskWith({ flour: 20, rice: 9, sugar: 4, oil: 3, daal: 4 });
    expect(desk.getLowStockItems()).toEqual(["rice", "oil"]);
  });

  it("checks every item's own threshold", () => {
    expect(deskWith({ flour: 20, rice: 9, sugar: 4, oil: 4, daal: 4 }).getLowStockItems())
      .toEqual(["rice"]);
    expect(deskWith({ flour: 20, rice: 10, sugar: 3, oil: 4, daal: 4 }).getLowStockItems())
      .toEqual(["sugar"]);
    expect(deskWith({ flour: 20, rice: 10, sugar: 4, oil: 3, daal: 4 }).getLowStockItems())
      .toEqual(["oil"]);
    expect(deskWith({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 3 }).getLowStockItems())
      .toEqual(["daal"]);
  });

  it("returns a new list and does not change stock", () => {
    const desk = deskWith({ flour: 19, rice: 10, sugar: 4, oil: 4, daal: 4 });
    const before = desk.getStock();
    const low = desk.getLowStockItems();
    low.push("flour");
    expect(desk.getLowStockItems()).toEqual(["flour"]);
    expect(desk.getStock()).toEqual(before);
  });
});

describe("F2-R15: saved stock and non-negative balance", () => {
  it("rejects malformed saved stock values", () => {
    const desk = createRationDesk({
      version: 1,
      families: [],
      stock: {
        flour: -5,
        rice: 2.5,
        sugar: Number.NaN,
        oil: Number.POSITIVE_INFINITY,
        daal: 4,
      },
      slips: [],
    });
    expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 4 });
  });

  it("keeps valid saved stock when a desk is rebuilt", () => {
    const first = createRationDesk();
    first.addStock("flour", 12);
    first.addStock("oil", 3);
    const second = createRationDesk(first.getData());
    expect(second.getStock()).toEqual({ flour: 12, rice: 0, sugar: 0, oil: 3, daal: 0 });
  });

  it("getStock returns a copy that cannot change the desk", () => {
    const desk = deskWith({ flour: 8 });
    const copy = desk.getStock();
    copy.flour = 999;
    expect(desk.getStock().flour).toBe(8);
  });
});
