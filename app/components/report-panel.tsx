"use client";

import { useEffect, useRef, useState } from "react";
import {
  AREAS,
  createRationDesk,
  ITEMS,
  maskCnic,
  type Item,
  type MonthlyReport,
  type RationDesk,
} from "@/lib/ration-desk";
import { loadSavedDesk } from "@/lib/desk-storage";
import { createMonthlyReportCsv } from "@/lib/report-csv";

const UNITS: Record<Item, string> = {
  flour: "kg", rice: "kg", sugar: "kg", oil: "litres", daal: "kg",
};

function thisMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export default function ReportPanel() {
  const deskRef = useRef<RationDesk | null>(null);
  if (deskRef.current === null) deskRef.current = createRationDesk();

  const [month, setMonth] = useState("");
  const [report, setReport] = useState<MonthlyReport | null>(null);

  useEffect(() => {
    const saved = loadSavedDesk();
    if (saved !== null) deskRef.current = createRationDesk(saved);

    const desk = deskRef.current ?? createRationDesk();
    deskRef.current = desk;
    const current = thisMonth();
    setMonth(current);
    setReport(desk.getMonthlyReport(current));
  }, []);

  function handleMonth(value: string) {
    setMonth(value);
    if (deskRef.current !== null) {
      setReport(deskRef.current.getMonthlyReport(value));
    }
  }

  function download() {
    if (report === null || month === "") return;
    const csv = createMonthlyReportCsv(report);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ration-report-${month}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="panel">
      <div className="field">
        <label htmlFor="report-month">Month</label>
        <input
          id="report-month"
          type="month"
          value={month}
          onChange={(event) => handleMonth(event.target.value)}
        />
      </div>

      {report !== null && (
        <>
          <p className="report-total">
            <span>Families served in {month}</span>
            <strong>{report.familiesServed}</strong>
          </p>

          <h2>Families by area</h2>
          <div className="table-wrap">
            <table className="report-table">
              <thead>
                <tr><th>Area</th><th>Families served</th></tr>
              </thead>
              <tbody>
                {AREAS.map((area) => (
                  <tr key={area}>
                    <td>{area}</td>
                    <td>{report.byArea[area]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2>Stock used</h2>
          <div className="table-wrap">
            <table className="report-table">
              <thead>
                <tr><th>Item</th><th>Quantity used</th></tr>
              </thead>
              <tbody>
                {ITEMS.map((item) => (
                  <tr key={item}>
                    <td>{item}</td>
                    <td>{report.stockUsed[item]} {UNITS[item]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2>Eligible families not served</h2>
          {report.notServed.length === 0 ? (
            <p className="empty">Every eligible family was served this month.</p>
          ) : (
            <ul className="families">
              {report.notServed.map((cnic) => (
                <li key={cnic}>
                  <span className="record-name mono">{maskCnic(cnic)}</span>
                </li>
              ))}
            </ul>
          )}

          <button type="button" onClick={download}>Download CSV</button>
        </>
      )}
    </section>
  );
}
