import express from "express";
import { Resend } from "resend";
import dotenv from "dotenv";

// This file is intentionally self-contained: Vercel bundles each api/ function on its own and does not
// reliably package sibling TypeScript modules. The data below mirrors src/data, and a test keeps them in sync.
const TRAIT_IDS = ["math", "science", "language", "focus", "curiosity", "social"] as const;
export type TraitId = (typeof TRAIT_IDS)[number];

export const PROGRAMS: { title: string; description: string; archetype: string; emoji: string; blurb: string; learnsBest: string }[] = [
  {
    "title": "Elite Scholars Program",
    "description": "An intensive track for advanced learners focusing on competitive mathematics and cutting-edge science research projects.",
    "archetype": "The Deep Thinker",
    "emoji": "🧠",
    "blurb": "{name} loves a big challenge and can stay locked in on it. Numbers and science puzzles light them up.",
    "learnsBest": "Tough problems, projects to dig into and room to go deep."
  },
  {
    "title": "Innovation & Design Lab",
    "description": "Perfect for creative explorers. Combines STEM education with hands-on robotics and digital design.",
    "archetype": "The Little Inventor",
    "emoji": "🔧",
    "blurb": "{name} is endlessly curious and learns by making, testing and tinkering with their own ideas.",
    "learnsBest": "Hands-on projects, open-ended challenges and plenty of “what if?”"
  },
  {
    "title": "Collaborative Leaders Track",
    "description": "Focuses on soft skills alongside core academics. Develops emotional intelligence and team project management.",
    "archetype": "The Team Captain",
    "emoji": "🤝",
    "blurb": "{name} shines with other people: sharing ideas, leading games and cheering friends on.",
    "learnsBest": "Group projects, talking ideas through and helping others learn."
  },
  {
    "title": "Foundation Mastery Course",
    "description": "Strengthens core academic pillars while building confidence and study habits in a supportive environment.",
    "archetype": "The Steady Builder",
    "emoji": "🧱",
    "blurb": "{name} grows best one step at a time. With the right pace and lots of encouragement, confidence builds fast.",
    "learnsBest": "Small steps, clear routines and plenty of praise for progress."
  }
];

export const TRAITS: Record<TraitId, { label: string; strength: string; nurture: string }> = {
  "math": {
    "label": "Maths",
    "strength": "Spots patterns quickly and enjoys working with numbers.",
    "nurture": "Build number confidence through short, playful daily practice."
  },
  "science": {
    "label": "Science",
    "strength": "Asks why things happen and likes to test ideas for themselves.",
    "nurture": "Make science concrete with hands-on, low-stakes experiments."
  },
  "language": {
    "label": "Language",
    "strength": "Expresses ideas clearly and enjoys stories and conversation.",
    "nurture": "Grow vocabulary and confidence by reading together and retelling."
  },
  "focus": {
    "label": "Focus",
    "strength": "Stays with a task and finishes what they start.",
    "nurture": "Build stamina gradually with short, structured work blocks."
  },
  "curiosity": {
    "label": "Curiosity",
    "strength": "Explores, questions and invents on their own.",
    "nurture": "Invite questions and offer open-ended materials to explore."
  },
  "social": {
    "label": "Teamwork",
    "strength": "Collaborates easily and supports other children.",
    "nurture": "Practise teamwork in small, low-pressure group activities."
  }
};

function getProgram(title: string) {
  const found = PROGRAMS.find((p) => p.title === title);
  if (!found) throw new Error(`Unknown program: ${title}`);
  return found;
}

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

  const titles = PROGRAMS.map((p) => p.title);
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
    <h1 style="margin:8px 0 0;font-size:28px;line-height:1.2">${program.emoji} ${escapeHtml(p.childName)} is ${escapeHtml(program.archetype)}</h1>
    <div style="opacity:.9;margin-top:4px">${escapeHtml(p.grade)}</div>
  </div>
  <div style="background:#fff;border:1px solid #e6dfd2;border-top:0;border-radius:0 0 16px 16px;padding:24px">
    <p style="margin:0 0 8px">Hello ${escapeHtml(p.parentName)}, here is the learning-style result you asked for.</p><p style="margin:0 0 16px;color:#56655d">${escapeHtml(program.blurb.replace("{name}", p.childName))}</p>
    <div style="background:#e4f1ea;border-radius:12px;padding:18px">
      <div style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#1f6f54;font-weight:700">Best learning path</div>
      <div style="font-size:22px;font-weight:700;margin:4px 0">${escapeHtml(program.title)}</div>
      <div style="color:#56655d">${escapeHtml(program.description)}</div>
      <div style="margin-top:10px;font-weight:600">Match strength: ${pct}%</div>
      ${p.runnerUp && p.probability - p.runnerUp.probability < 0.3 ? `<div style="margin-top:6px;color:#56655d">A close second: ${escapeHtml(p.runnerUp.program)} (${Math.round(p.runnerUp.probability * 100)}%).</div>` : ""}
    </div>
    <h2 style="font-size:18px;margin:24px 0 8px">Superpowers at a glance</h2>
    <table style="width:100%;border-collapse:collapse">${rows}</table>
    ${strengths.length ? `<h2 style="font-size:18px;margin:24px 0 8px">Superpowers</h2><ul style="padding-left:18px;margin:0">${list(strengths, "strength")}</ul>` : ""}
    ${growth.length ? `<h2 style="font-size:18px;margin:24px 0 8px">Grow next</h2><ul style="padding-left:18px;margin:0">${list(growth, "nurture")}</ul>` : ""}
    <p style="margin:24px 0 0;font-size:12px;color:#56655d;line-height:1.5">This is guidance based on a parent's observations, not a diagnosis or an exam. The recommendation comes from a model trained on a synthetic dataset built from program criteria.</p>
  </div>
</div></body></html>`;

  return { subject: `${p.childName} is ${program.archetype}: result from Smartroots`, html };
}

dotenv.config();
const app = express();
app.use(express.json({ limit: "20kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/send-report", async (req, res) => {
  // Honeypot: bots fill the hidden field. Pretend success and send nothing.
  if (typeof req.body?.website === "string" && req.body.website.trim() !== "") {
    return res.status(200).json({ success: true });
  }

  const parsed = parsePayload(req.body);
  if (!parsed.ok) return res.status(400).json({ error: parsed.error });

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is not configured");
    return res.status(500).json({ error: "Email is not set up on this site yet. Please try again later." });
  }

  try {
    const { subject, html } = buildReport(parsed.value);
    const resend = new Resend(apiKey);
    const result = await resend.emails.send({
      from: process.env.REPORT_FROM_EMAIL || "Smartroots Discovery <onboarding@resend.dev>",
      to: [parsed.value.email],
      subject,
      html,
    });
    if (result.error) {
      console.error("Resend rejected the message:", result.error.message);
      return res.status(502).json({ error: "We could not deliver the email to that address. Please check it and try again." });
    }
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Email API error:", error);
    return res.status(502).json({ error: "We could not send the email right now. Please try again in a moment." });
  }
});

export default app;
