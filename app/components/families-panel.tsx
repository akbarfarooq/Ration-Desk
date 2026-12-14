"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  AREAS,
  createRationDesk,
  maskCnic,
  type Family,
  type FamilyInput,
  type RationDesk,
  type Status,
} from "@/lib/ration-desk";
import { loadSavedDesk, saveDesk } from "@/lib/desk-storage";
import { formatCnicInput, formatPhoneInput, MEMBER_CHOICES } from "@/lib/input-format";

type Notice = { kind: "ok" | "error"; text: string };

function statusText(status: Status): string {
  if (status === "eligible") return "Eligible — give ration";
  if (status === "review") return "Review — send to a supervisor; no ration yet";
  return "Not eligible — no ration";
}

export default function FamiliesPanel() {
  const deskRef = useRef<RationDesk | null>(null);
  if (deskRef.current === null) deskRef.current = createRationDesk();

  const [name, setName] = useState("");
  const [cnic, setCnic] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState<string>(AREAS[0]);
  const [members, setMembers] = useState(String(MEMBER_CHOICES[0]));
  const [income, setIncome] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [families, setFamilies] = useState<Family[]>([]);

  useEffect(() => {
    const saved = loadSavedDesk();
    if (saved !== null) {
      deskRef.current = createRationDesk(saved);
      setFamilies(saved.families);
    }
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const desk = deskRef.current ?? createRationDesk();

    const input: FamilyInput = {
      name,
      cnic,
      phone,
      area,
      members: members === "" ? Number.NaN : Number(members),
      income: income === "" ? Number.NaN : Number(income),
    };

    const result = desk.registerFamily(input);
    if (!result.ok) {
      setNotice({ kind: "error", text: result.error });
      return;
    }

    setNotice({ kind: "ok", text: `Registered. ${statusText(result.status)}` });
    setFamilies([...families, { ...input, status: result.status }]);
    saveDesk(desk.getData());

    setName("");
    setCnic("");
    setPhone("");
    setArea(AREAS[0]);
    setMembers(String(MEMBER_CHOICES[0]));
    setIncome("");
  }

  return (
    <section className="panel">
      <h2>Register a family</h2>
      <form className="form-grid" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="name">Head of family</label>
          <input id="name" value={name} onChange={(event) => setName(event.target.value)} />
        </div>

        <div className="field">
          <label htmlFor="cnic">CNIC (5 digits - 7 digits - 1 digit, dashes added automatically)</label>
          <input
            id="cnic"
            type="text"
            inputMode="numeric"
            maxLength={15}
            value={cnic}
            onChange={(event) => setCnic(formatCnicInput(event.target.value))}
          />
        </div>

        <div className="field">
          <label htmlFor="phone">Phone (11 digits, no dashes)</label>
          <input
            id="phone"
            type="text"
            inputMode="numeric"
            maxLength={11}
            value={phone}
            onChange={(event) => setPhone(formatPhoneInput(event.target.value))}
          />
        </div>

        <div className="field">
          <label htmlFor="area">Area</label>
          <select id="area" value={area} onChange={(event) => setArea(event.target.value)}>
            {AREAS.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="members">Family members</label>
          <select
            id="members"
            value={members}
            onChange={(event) => setMembers(event.target.value)}
          >
            {MEMBER_CHOICES.map((choice) => (
              <option key={choice} value={choice}>{choice}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="income">Monthly income (rupees)</label>
          <input
            id="income"
            type="number"
            value={income}
            onChange={(event) => setIncome(event.target.value)}
          />
        </div>

        <button type="submit">Register family</button>
      </form>

      {notice !== null && (
        <p className={`notice ${notice.kind}`} role="status">{notice.text}</p>
      )}

      <h2>Registered families</h2>
      {families.length === 0 ? (
        <p className="empty">No families registered yet. The register opens with the first name.</p>
      ) : (
        <ul className="families">
          {families.map((family) => (
            <li key={family.cnic}>
              <div className="record-head">
                <strong className="record-name">{family.name}</strong>
                <span className={`status ${family.status}`}>{statusText(family.status)}</span>
              </div>
              <dl className="record-grid">
                <div>
                  <dt>CNIC</dt>
                  <dd className="mono">{maskCnic(family.cnic)}</dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd className="mono">{family.phone}</dd>
                </div>
                <div>
                  <dt>Area</dt>
                  <dd>{family.area}</dd>
                </div>
                <div>
                  <dt>Members</dt>
                  <dd className="mono">{family.members}</dd>
                </div>
                <div>
                  <dt>Income</dt>
                  <dd className="mono">Rs {family.income}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
