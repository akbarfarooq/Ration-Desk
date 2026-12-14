"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { createRationDesk, ITEMS, type Item, type RationDesk } from "@/lib/ration-desk";
import { loadSavedDesk, saveDesk } from "@/lib/desk-storage";

type Notice = { kind: "ok" | "error"; text: string };
type Stock = Record<Item, number>;

const UNITS: Record<Item, string> = {
  flour: "kg", rice: "kg", sugar: "kg", oil: "litres", daal: "kg",
};

const LOW_AMOUNTS: Record<Item, number> = {
  flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4,
};

export default function StockPanel() {
  const deskRef = useRef<RationDesk | null>(null);
  if (deskRef.current === null) deskRef.current = createRationDesk();

  const [stock, setStock] = useState<Stock>(() => deskRef.current!.getStock());
  const [lowItems, setLowItems] = useState<Item[]>([]);
  const [item, setItem] = useState<Item>(ITEMS[0]);
  const [quantity, setQuantity] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    const saved = loadSavedDesk();
    if (saved !== null) deskRef.current = createRationDesk(saved);

    const desk = deskRef.current;
    if (desk !== null) {
      setStock(desk.getStock());
      setLowItems(desk.getLowStockItems());
    }
  }, []);

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const desk = deskRef.current ?? createRationDesk();
    const amount = quantity === "" ? Number.NaN : Number(quantity);

    const result = desk.addStock(item, amount);
    if (!result.ok) {
      setNotice({ kind: "error", text: result.error });
      return;
    }

    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
    saveDesk(desk.getData());
    setNotice({ kind: "ok", text: `Added ${amount} ${UNITS[item]} of ${item}.` });
    setQuantity("");
  }

  return (
    <section className="panel">
      <h2>Current stock</h2>
      <ul className="stock-list">
        {ITEMS.map((name) => (
          <li key={name}>
            <strong className="record-name">{name}</strong>
            <span className="stock-amount">
              {stock[name]} <small>{UNITS[name]}</small>
            </span>
            {lowItems.includes(name) && (
              <span className="warning">
                Low stock — below {LOW_AMOUNTS[name]} {UNITS[name]} needed for a Large package
              </span>
            )}
          </li>
        ))}
      </ul>

      <h2>Add stock</h2>
      <form onSubmit={handleAdd}>
        <div className="field">
          <label htmlFor="stock-item">Item</label>
          <select
            id="stock-item"
            value={item}
            onChange={(event) => setItem(event.target.value as Item)}
          >
            {ITEMS.map((name) => (
              <option key={name} value={name}>{name} ({UNITS[name]})</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="stock-quantity">Quantity (whole number above 0)</label>
          <input
            id="stock-quantity"
            type="text"
            inputMode="numeric"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value.replace(/\D/g, ""))}
          />
        </div>

        <button type="submit">Add stock</button>
      </form>

      {notice !== null && (
        <p className={`notice ${notice.kind}`} role="status">{notice.text}</p>
      )}
    </section>
  );
}
