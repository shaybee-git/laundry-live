/** A cell value as CSV, quoted and safe to open in a spreadsheet. */
function cell(value: string): string {
  // A leading = + - @ (or tab/CR) would run as a formula in Excel or Sheets.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function toCsv(header: readonly string[], rows: readonly (readonly string[])[]): string {
  return [header, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
}

/** Saves the CSV in the browser. Nothing is sent anywhere. */
export function downloadCsv(filename: string, csv: string): void {
  // A byte-order mark so Excel opens UTF-8 (Rs, names) correctly.
  const blob = new Blob(['﻿', csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
