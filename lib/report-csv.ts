import { AREAS, ITEMS, maskCnic, type MonthlyReport } from "./ration-desk";

/** Quote a CSV field only when it contains a comma, a quote, or a line break. */
function escapeCsv(value: string | number): string {
  const text = String(value);
  if (/[",\r\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

/**
 * Turn a monthly report into CSV text.
 * The report's CNICs are masked here, so the file never holds a full CNIC.
 */
export function createMonthlyReportCsv(report: MonthlyReport): string {
  const rows: Array<Array<string | number>> = [];

  rows.push(["Monthly ration report"]);
  rows.push(["Families served", report.familiesServed]);
  rows.push([]);

  rows.push(["Area", "Families served"]);
  for (const area of AREAS) rows.push([area, report.byArea[area]]);
  rows.push([]);

  rows.push(["Item", "Quantity used"]);
  for (const item of ITEMS) rows.push([item, report.stockUsed[item]]);
  rows.push([]);

  rows.push(["Eligible family not served (masked CNIC)"]);
  for (const cnic of report.notServed) rows.push([maskCnic(cnic)]);

  return rows.map((row) => row.map(escapeCsv).join(",")).join("\r\n") + "\r\n";
}
