import { FIELDS } from "../data/fields";
import type { CareerRecord } from "../ml/runtime";

const LEVEL: Record<number, string> = { 3: "Vocational training or a diploma", 4: "A bachelor's degree", 5: "A master's degree or higher" };

/** A short text list of the starred careers to paste into a note or message. */
export function shortlistText(careers: CareerRecord[]): string {
  if (!careers.length) return "My career shortlist is empty.";
  const lines = ["My career shortlist (Smartroots)", ""];
  careers.forEach((c, i) => lines.push(`${i + 1}. ${c.t} - ${FIELDS[c.f].name}, ${LEVEL[c.z] ?? "training varies"}`));
  lines.push("", "Check courses and exams on official websites before deciding.");
  return lines.join("\n");
}

const cell = (v: string | number) => {
  let t = String(v);
  if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`; // never let a spreadsheet run a career title as a formula
  return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
};

/** The same list as CSV: code, title, field, education. */
export function shortlistCsv(careers: CareerRecord[]): string {
  const rows = careers.map((c) => [c.c, c.t, FIELDS[c.f].name, LEVEL[c.z] ?? ""].map(cell).join(","));
  return ["code,title,field,education", ...rows].join("\n") + "\n";
}
