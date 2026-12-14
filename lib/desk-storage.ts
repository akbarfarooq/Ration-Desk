import type { DeskData, Family, Item } from "./ration-desk";

/** The shape we keep in the browser. The rules file decides what is valid. */
export type SavedDesk = {
  version: number;
  families: Family[];
  stock: Record<Item, number>;
  slips: string[];
  distributions?: unknown[];
};

const STORAGE_KEY = "ration-desk:v1";

/** Read saved data after the page has mounted. Returns null when there is nothing usable. */
export function loadSavedDesk(): SavedDesk | null {
  if (typeof window === "undefined") return null;

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === null) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<SavedDesk> | null;
    if (parsed === null || typeof parsed !== "object" || !Array.isArray(parsed.families)) {
      return null;
    }
    return parsed as SavedDesk;
  } catch {
    return null;
  }
}

/** Save a snapshot of the desk. Safe to call during rendering on the server. */
export function saveDesk(data: DeskData): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
