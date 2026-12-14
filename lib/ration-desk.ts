/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

const CNIC_PATTERN = /^\d{5}-\d{7}-\d$/;
const PHONE_PATTERN = /^03\d{9}$/;
const NAME_PATTERN = /^[A-Za-z ]+$/;
const STATUSES: readonly Status[] = ["eligible", "review", "not_eligible"];

const NAME_ERROR = "Name must use only letters and spaces, with at least 3 letters";
const CNIC_ERROR = "CNIC must look like 42101-1234567-1";
const PHONE_ERROR = "Phone must be 11 digits and start with 03";
const AREA_ERROR = "Area must be one of: Naya Nazimabad, Orangi, Korangi, Lyari, Malir";
const MEMBERS_ERROR = "Members must be a whole number from 1 to 20";
const INCOME_ERROR = "Income must be a whole number of rupees, 0 or more";
const DUPLICATE_ERROR = "CNIC already registered";
const ITEM_ERROR = "Item must be one of: flour, rice, sugar, oil, daal";
const QUANTITY_ERROR = "Quantity must be a whole number greater than 0";

const PACKAGES = {
  small: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
  large: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
} satisfies Record<"small" | "large", Record<Item, number>>;

/** An item is low when it is below the amount needed for a Large package. */
const LOW_STOCK: Record<Item, number> = PACKAGES.large;

type DeskState = {
  version: 1;
  families: Family[];
  stock: Record<Item, number>;
  slips: string[];
};

function emptyStock(): Record<Item, number> {
  return { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
}

function emptyState(): DeskState {
  return { version: 1, families: [], stock: emptyStock(), slips: [] };
}

function isValidName(name: string): boolean {
  if (!NAME_PATTERN.test(name)) return false;
  return (name.match(/[A-Za-z]/g) ?? []).length >= 3;
}

function isValidCnic(cnic: string): boolean {
  return CNIC_PATTERN.test(cnic);
}

function isValidPhone(phone: string): boolean {
  return PHONE_PATTERN.test(phone);
}

function isValidArea(area: string): boolean {
  return (AREAS as readonly string[]).includes(area);
}

function isValidMembers(members: number): boolean {
  return Number.isInteger(members) && members >= 1 && members <= 20;
}

function isValidIncome(income: number): boolean {
  return Number.isInteger(income) && income >= 0;
}

function decideStatus(income: number, members: number): Status {
  const perPerson = income / members;
  if (perPerson <= 8000) return "eligible";
  if (perPerson <= 12000) return "review";
  return "not_eligible";
}

function validateFamily(input: FamilyInput, families: Family[]): string | undefined {
  if (!isValidName(input.name)) return NAME_ERROR;
  if (!isValidCnic(input.cnic)) return CNIC_ERROR;
  if (!isValidPhone(input.phone)) return PHONE_ERROR;
  if (!isValidArea(input.area)) return AREA_ERROR;
  if (!isValidMembers(input.members)) return MEMBERS_ERROR;
  if (!isValidIncome(input.income)) return INCOME_ERROR;
  if (families.some((family) => family.cnic === input.cnic)) return DUPLICATE_ERROR;
  return undefined;
}

/** Rebuild a desk's state from saved data, ignoring anything malformed. */
function toState(saved: DeskData): DeskState {
  const state = emptyState();
  if (saved === null || typeof saved !== "object") return state;

  const raw = saved as Partial<DeskState>;

  if (Array.isArray(raw.families)) {
    const seen = new Set<string>();
    for (const entry of raw.families) {
      if (entry === null || typeof entry !== "object") continue;
      const family = entry as Family;
      if (typeof family.cnic !== "string" || seen.has(family.cnic)) continue;
      if (
        typeof family.name !== "string" ||
        typeof family.phone !== "string" ||
        typeof family.area !== "string" ||
        !isValidName(family.name) ||
        !isValidCnic(family.cnic) ||
        !isValidPhone(family.phone) ||
        !isValidArea(family.area) ||
        !isValidMembers(family.members) ||
        !isValidIncome(family.income) ||
        !STATUSES.includes(family.status)
      ) {
        continue;
      }
      seen.add(family.cnic);
      state.families.push({ ...family });
    }
  }

  if (raw.stock !== null && typeof raw.stock === "object") {
    const stock = raw.stock as Record<string, unknown>;
    for (const item of ITEMS) {
      const quantity = stock[item];
      if (typeof quantity === "number" && Number.isInteger(quantity) && quantity >= 0) {
        state.stock[item] = quantity;
      }
    }
  }

  if (Array.isArray(raw.slips)) {
    state.slips = raw.slips.filter((slip): slip is string => typeof slip === "string");
  }

  return state;
}

function isStockItem(item: string): item is Item {
  return (ITEMS as readonly string[]).includes(item);
}

/** The package for a family size: Small for 1–4 members, Large for 5 or more. */
function packageForMembers(members: number): Record<Item, number> {
  return members <= 4 ? { ...PACKAGES.small } : { ...PACKAGES.large };
}

/**
 * Reduce stock only when every requested quantity is available.
 * On any shortage, nothing is reduced; Feature 3 will call this when issuing ration.
 */
function reduceStock(state: DeskState, required: Record<Item, number>): Result {
  for (const item of ITEMS) {
    const quantity = required[item];
    if (!Number.isInteger(quantity) || quantity < 0) {
      return { ok: false, error: "Package quantity must be a whole number of 0 or more" };
    }
    if (state.stock[item] < quantity) {
      return { ok: false, error: `Low stock: ${item}` };
    }
  }
  for (const item of ITEMS) {
    state.stock[item] -= required[item];
  }
  return { ok: true };
}

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  return cnic.replace(/^(\d{5})-\d{7}-(\d)$/, "$1-*******-$2");
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const state = saved === undefined ? emptyState() : toState(saved);

  return {
    registerFamily(input: FamilyInput): Result<{ status: Status }> {
      const error = validateFamily(input, state.families);
      if (error !== undefined) return { ok: false, error };

      const status = decideStatus(input.income, input.members);
      const family: Family = {
        name: input.name,
        cnic: input.cnic,
        phone: input.phone,
        area: input.area as Area,
        members: input.members,
        income: input.income,
        status,
      };
      state.families.push(family);
      return { ok: true, status };
    },

    getFamily(cnic: string): Family | undefined {
      const family = state.families.find((entry) => entry.cnic === cnic);
      return family === undefined ? undefined : { ...family };
    },

    addStock(item: string, quantity: number): Result {
      if (!isStockItem(item)) return { ok: false, error: ITEM_ERROR };
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return { ok: false, error: QUANTITY_ERROR };
      }
      state.stock[item] += quantity;
      return { ok: true };
    },

    getStock(): Record<Item, number> {
      return { ...state.stock };
    },

    getLowStockItems(): Item[] {
      return ITEMS.filter((item) => state.stock[item] < LOW_STOCK[item]);
    },

    distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }> {
      void cnic;
      void date;
      return { ok: false, error: "Distribution is available in Feature 3" };
    },

    getMonthlyReport(month: string): MonthlyReport {
      void month;
      const byArea = {} as Record<Area, number>;
      for (const area of AREAS) byArea[area] = 0;
      return { familiesServed: 0, byArea, stockUsed: emptyStock(), notServed: [] };
    },

    getData(): DeskData {
      return {
        version: 1,
        families: state.families.map((family) => ({ ...family })),
        stock: { ...state.stock },
        slips: [...state.slips],
      };
    },
  };
}
