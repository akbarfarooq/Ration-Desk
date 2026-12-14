"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  createRationDesk,
  ITEMS,
  maskCnic,
  type Item,
  type RationDesk,
  type Status,
} from "@/lib/ration-desk";
import { loadSavedDesk, saveDesk } from "@/lib/desk-storage";
import { formatCnicInput } from "@/lib/input-format";

type Notice = { kind: "ok" | "error"; text: string };
type Done = { slip: string; cnic: string; package: Record<Item, number> };

const UNITS: Record<Item, string> = {
  flour: "kg", rice: "kg", sugar: "kg", oil: "litres", daal: "kg",
};

function statusText(status: Status): string {
  if (status === "eligible") return "Eligible — ration may be given";
  if (status === "review") return "Review — send to a supervisor; no ration yet";
  return "Not eligible — no ration";
}

function todayInput(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export default function DistributionPanel() {
  const deskRef = useRef<RationDesk | null>(null);
  if (deskRef.current === null) deskRef.current = createRationDesk();

  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [done, setDone] = useState<Done | null>(null);

  useEffect(() => {
    const saved = loadSavedDesk();
    if (saved !== null) deskRef.current = createRationDesk(saved);
    setDate(todayInput());
  }, []);

  const family = cnic.length === 15 ? deskRef.current?.getFamily(cnic) : undefined;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const desk = deskRef.current ?? createRationDesk();

    const result = desk.distribute(cnic, date);
    if (!result.ok) {
      setDone(null);
      setNotice({ kind: "error", text: result.error });
      return;
    }

    saveDesk(desk.getData());
    setDone({ slip: result.slip, cnic, package: result.package });
    setNotice({ kind: "ok", text: `Ration given to ${maskCnic(cnic)}.` });
    setCnic("");
  }

  return (
    <section className="panel">
      <h2>Give ration</h2>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="distribution-cnic">CNIC (5 digits - 7 digits - 1 digit)</label>
          <input
            id="distribution-cnic"
            type="text"
            inputMode="numeric"
            maxLength={15}
            value={cnic}
            onChange={(event) => setCnic(formatCnicInput(event.target.value))}
          />
        </div>

        {family !== undefined && (
          <div className="preview">
            <p className="record-name">{family.name}</p>
            <p className="preview-meta">
              {family.area} · {family.members} members
            </p>
            <p className={`status ${family.status}`}>{statusText(family.status)}</p>
          </div>
        )}

        <div className="field">
          <label htmlFor="distribution-date">Distribution date</label>
          <input
            id="distribution-date"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </div>

        <button type="submit">Give ration</button>
      </form>

      {notice !== null && (
        <p className={`notice ${notice.kind}`} role="status">{notice.text}</p>
      )}

      {done !== null && (
        <div className="slip">
          <h2>Ration slip</h2>
          <span className="slip-number">{done.slip}</span>
          <p>
            Masked CNIC: <span className="mono">{maskCnic(done.cnic)}</span>
          </p>
          <ul className="stock-list">
            {ITEMS.map((item) => (
              <li key={item}>
                <strong>{item}</strong>
                <span className="mono">
                  {done.package[item]} {UNITS[item]}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
