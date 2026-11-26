import { PROGRAM_CATALOG, getProgram } from "../src/data/programCatalog.ts";
import { TRAIT_IDS, TRAITS, type TraitId } from "../src/data/traits.ts";

/** Structured payload from the browser. The server renders the email itself. */
export interface ReportPayload {
  email: string;
  parentName: string;
  childName: string;
  grade: string;
  program: string;
  probability: number;
  runnerUp: { program: string; probability: number } | null;
  traits: Record<TraitId, number>;
}

const EMAIL = /^[^\s@<>()"]+@[^\s@<>()"]+\.[^\s@<>()"]+$/;

export const escapeHtml = (value: string): string =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const text = (v: unknown, min: number, max: number): string | null =>
  typeof v === "string" && v.trim().length >= min && v.trim().length <= max ? v.trim() : null;

/** Validates untrusted input. Returns a clean payload or an error message. */
export function parsePayload(body: unknown): { ok: true; value: ReportPayload } | { ok: false; error: string } {
  const b = (body ?? {}) as Record<string, unknown>;
  const email = text(b.email, 5, 200);
  const parentName = text(b.parentName, 1, 100);
  const childName = text(b.childName, 2, 40);
  const grade = text(b.grade, 1, 20);
  if (!email || !EMAIL.test(email)) return { ok: false, error: "Please enter a valid email address." };
  if (!parentName) return { ok: false, error: "Please enter your name." };
  if (!childName || !grade) return { ok: false, error: "The assessment data is incomplete. Please retake it." };

  const titles = PROGRAM_CATALOG.map((p) => p.title);
  const program = typeof b.program === "string" && titles.includes(b.program) ? b.program : null;
  const probability = typeof b.probability === "number" && b.probability >= 0 && b.probability <= 1 ? b.probability : null;
  if (!program || probability === null) return { ok: false, error: "The assessment data is incomplete. Please retake it." };

  const traitsIn = (b.traits ?? {}) as Record<string, unknown>;
  const traits = {} as Record<TraitId, number>;
  for (const id of TRAIT_IDS) {
    const v = traitsIn[id];
    if (typeof v !== "number" || !Number.isInteger(v) || v < 1 || v > 5) {
      return { ok: false, error: "The assessment data is incomplete. Please retake it." };
    }
    traits[id] = v;
  }

  let runnerUp: ReportPayload["runnerUp"] = null;
  const r = b.runnerUp as { program?: unknown; probability?: unknown } | null;
  if (r && typeof r.program === "string" && titles.includes(r.program) && typeof r.probability === "number" && r.probability >= 0 && r.probability <= 1) {
    runnerUp = { program: r.program, probability: r.probability };
  }

  return { ok: true, value: { email, parentName, childName, grade, program, probability, runnerUp, traits } };
}

export function buildReport(p: ReportPayload): { subject: string; html: string } {
  const program = getProgram(p.program);
  const ranked = [...TRAIT_IDS].sort((a, b) => p.traits[b] - p.traits[a] || TRAIT_IDS.indexOf(a) - TRAIT_IDS.indexOf(b));
  const strengths = ranked.filter((t) => p.traits[t] >= 4).slice(0, 2);
  const growth = [...ranked].reverse().filter((t) => p.traits[t] <= 3 && !strengths.includes(t)).slice(0, 2);
  const pct = Math.round(p.probability * 100);

  const bar = (score: number) =>
    `<span style="display:inline-block;width:120px;height:8px;background:#e6dfd2;border-radius:99px;vertical-align:middle"><span style="display:block;width:${score * 20}%;height:8px;background:#1f6f54;border-radius:99px"></span></span>`;

  const rows = TRAIT_IDS.map(
    (t) =>
      `<tr><td style="padding:6px 0;color:#14201b">${escapeHtml(TRAITS[t].label)}</td><td style="padding:6px 0;text-align:right">${bar(p.traits[t])} <span style="color:#56655d;font-size:13px">${p.traits[t]}/5</span></td></tr>`,
  ).join("");

  const list = (ids: TraitId[], field: "strength" | "nurture") =>
    ids.map((t) => `<li style="margin:4px 0"><strong>${escapeHtml(TRAITS[t].label)}:</strong> ${escapeHtml(TRAITS[t][field])}</li>`).join("");

  const html = `<!doctype html><html><body style="margin:0;background:#faf7f2;font-family:Segoe UI,Arial,sans-serif;color:#14201b">
<div style="max-width:600px;margin:0 auto;padding:24px">
  <div style="background:#1f6f54;color:#fff;border-radius:16px 16px 0 0;padding:28px 24px">
    <div style="font-size:13px;letter-spacing:.12em;text-transform:uppercase;opacity:.85">Smartroots Discovery</div>
    <h1 style="margin:8px 0 0;font-size:26px;line-height:1.2">${escapeHtml(p.childName)}'s smart root</h1>
    <div style="opacity:.9;margin-top:4px">${escapeHtml(p.grade)}</div>
  </div>
  <div style="background:#fff;border:1px solid #e6dfd2;border-top:0;border-radius:0 0 16px 16px;padding:24px">
    <p style="margin:0 0 16px">Hello ${escapeHtml(p.parentName)}, here is the strengths profile you asked for.</p>
    <div style="background:#e4f1ea;border-radius:12px;padding:18px">
      <div style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#1f6f54;font-weight:700">Best-fit program</div>
      <div style="font-size:22px;font-weight:700;margin:4px 0">${escapeHtml(program.title)}</div>
      <div style="color:#56655d">${escapeHtml(program.description)}</div>
      <div style="margin-top:10px;font-weight:600">Match strength: ${pct}%</div>
      ${p.runnerUp && p.probability - p.runnerUp.probability < 0.3 ? `<div style="margin-top:6px;color:#56655d">A close second: ${escapeHtml(p.runnerUp.program)} (${Math.round(p.runnerUp.probability * 100)}%).</div>` : ""}
    </div>
    <h2 style="font-size:18px;margin:24px 0 8px">Trait ratings</h2>
    <table style="width:100%;border-collapse:collapse">${rows}</table>
    ${strengths.length ? `<h2 style="font-size:18px;margin:24px 0 8px">Strengths</h2><ul style="padding-left:18px;margin:0">${list(strengths, "strength")}</ul>` : ""}
    ${growth.length ? `<h2 style="font-size:18px;margin:24px 0 8px">Room to grow</h2><ul style="padding-left:18px;margin:0">${list(growth, "nurture")}</ul>` : ""}
    <p style="margin:24px 0 0;font-size:12px;color:#56655d;line-height:1.5">This is guidance based on a parent's observations, not a diagnosis or an exam. The recommendation comes from a model trained on a synthetic dataset built from program criteria.</p>
  </div>
</div></body></html>`;

  return { subject: `${p.childName}'s strengths profile from Smartroots`, html };
}
