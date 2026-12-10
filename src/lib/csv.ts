// Build a CSV that opens cleanly in Excel / Google Sheets.
// - every cell quoted, inner quotes doubled
// - cells starting with = + - @ (or tab/CR) get a leading ' so a sign-up
//   name like "=HYPERLINK(…)" can't run as a formula
export function csvCell(value: unknown): string {
  let s = value == null ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export function toCsv(headers: string[], rows: unknown[][]): string {
  // BOM so Excel reads UTF-8 (₦, accents) correctly.
  return '﻿' + [headers, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n');
}
