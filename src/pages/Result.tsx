import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Compass, Download, GraduationCap, Info, Loader2, Printer, RotateCcw, Sparkles, TriangleAlert } from "lucide-react";
import { Bars } from "../components/Bars";
import { FIELD_ICONS } from "../components/icons";
import { Reveal } from "../components/Reveal";
import { TONE } from "../components/tones";
import { FIELDS, JOB_ZONE_LEVEL, type FieldId } from "../data/fields";
import { FEATURES } from "../data/features";
import { analyze, featureRatings, type Analysis } from "../lib/analysis";
import { growthAreas } from "../lib/growth";
import { buildStudyPlan } from "../lib/studyPlan";
import { loadCareers, type CareerRecord } from "../ml/runtime";
import { BAND_LABEL, MentorUnavailable, askMentor, bandFor, builtInAdvice, buildMentorRequest, type AdviceSource, type MentorAdvice, type MentorFailure } from "../lib/mentor";
import { buildExport, exportFileName, summaryText } from "../lib/exportResults";
import { describeChange, entryFrom, recordResult, type HistoryEntry } from "../lib/history";
import { clearSession, isComplete, loadSession } from "../lib/session";
import { useSeo } from "../seo/useSeo";

const BAND_STYLE = { strong: "bg-mint-soft text-mint", good: "bg-brand-soft text-brand", explore: "bg-sun-soft text-sun" } as const;

const FAIL_TEXT: Record<MentorFailure, string> = {
  unavailable: "The AI mentor is not switched on for this site right now.",
  upstream: "The AI mentor could not answer just now.",
  bad_response: "The AI mentor sent an answer we could not use.",
  rate_limited: "Too many requests from this connection. Please try again later.",
  network: "We could not reach the AI mentor. Check your connection.",
};

function SectionHead({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">{title}</h2>
      {text && <p className="mt-2.5 text-muted">{text}</p>}
    </div>
  );
}

function Skeleton() {
  return (
    <div className="container-page py-16" role="status" aria-live="polite">
      <div className="mx-auto max-w-md text-center">
        <Loader2 className="mx-auto animate-spin text-brand" size={34} aria-hidden="true" />
        <p className="mt-4 font-display text-xl font-bold">Reading your answers…</p>
        <p className="mt-1 text-muted">Comparing you with 532 real careers.</p>
      </div>
    </div>
  );
}

function StudyPlan({ subjects }: { subjects: string[] }) {
  const [hours, setHours] = useState(5);
  const plan = buildStudyPlan(subjects, hours, 5);
  return (
    <div className="no-print mt-7 border-t border-line pt-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h4 className="text-sm font-bold">A simple weekly study plan</h4>
        <label className="text-sm font-semibold">
          <span className="mr-2">Hours a week</span>
          <select className="field !inline-block !w-auto !py-1.5" value={hours} onChange={(e) => setHours(Number(e.target.value))}>
            {[3, 5, 8, 12].map((h) => <option key={h} value={h}>{h}</option>)}
          </select>
        </label>
      </div>
      <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
        {plan.map((d) => (
          <li key={d.day} className="rounded-xl border border-line p-3">
            <span className="font-semibold">{d.day}</span>
            <ul className="mt-1 text-muted">{d.blocks.map((b, i) => <li key={i}>{b.subject}: {b.minutes} min</li>)}</ul>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted">A starting point, not a rule. Adjust it to your school timetable.</p>
    </div>
  );
}

function downloadJson(name: string, data: unknown) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Result() {
  useSeo("/result", { noindex: true });
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const session = useMemo(() => loadSession(), []);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [error, setError] = useState(false);
  const [tab, setTab] = useState<FieldId | null>(null);
  const [mentorOn, setMentorOn] = useState<boolean | null>(null);
  const [mentor, setMentor] = useState<{ status: "idle" | "loading" | "done" | "failed"; advice?: MentorAdvice; kind?: MentorFailure }>({ status: "idle" });
  const roadmap = useRef<HTMLElement>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [copied, setCopied] = useState(false);
  const [records, setRecords] = useState<Map<string, CareerRecord>>(new Map());

  const valid = !!session && isComplete(session.answers);

  useEffect(() => {
    if (!valid || !session) return;
    let live = true;
    analyze(session.answers)
      .then((a) => live && (setAnalysis(a), setTab(a.fields[0].field)))
      .catch(() => live && setError(true));
    return () => { live = false; };
  }, [valid, session]);

  useEffect(() => {
    if (!analysis) return;
    let live = true;
    loadCareers().then((all) => live && setRecords(new Map(all.map((c) => [c.c, c])))).catch(() => undefined);
    return () => { live = false; };
  }, [analysis]);

  useEffect(() => {
    if (analysis) setHistory(recordResult(entryFrom(analysis)));
  }, [analysis]);

  useEffect(() => {
    let live = true;
    fetch("/api/health").then((r) => r.json()).then((j) => live && setMentorOn(Boolean(j?.mentor))).catch(() => live && setMentorOn(false));
    return () => { live = false; };
  }, []);

  const copySummary = async () => {
    if (!analysis || !session) return;
    try {
      await navigator.clipboard.writeText(summaryText(buildExport(analysis, session.profile)));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the download button still works */
    }
  };

  if (!valid || !session) return <Navigate to="/assessment" replace />;
  if (error) {
    return (
      <div className="container-page py-20 text-center">
        <TriangleAlert className="mx-auto text-clay" size={34} aria-hidden="true" />
        <h1 className="mt-3 text-2xl font-extrabold">Something went wrong reading your answers</h1>
        <p className="mt-2 text-muted">Your answers are safe on this device. Please try again.</p>
        <Link to="/assessment" className="btn btn-primary mt-6">Back to the quiz</Link>
      </div>
    );
  }
  if (!analysis) return <Skeleton />;

  const { profile } = session;
  const best = FIELDS[analysis.fields[0].field];
  const BestIcon = FIELD_ICONS[best.id];
  const bestBand = bandFor(analysis.fields[0].probability);
  const top3 = analysis.fields.slice(0, 3);
  const others = analysis.fields.slice(3);
  const builtIn = builtInAdvice(analysis, profile);
  const advice = mentor.status === "done" && mentor.advice ? mentor.advice : builtIn;
  const source: AdviceSource = mentor.status === "done" ? "gemini" : "built-in";
  const sent = buildMentorRequest(analysis, profile);
  const openRoadmap = (f: FieldId) => { setTab(f); roadmap.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); };

  const ask = async () => {
    setMentor({ status: "loading" });
    try {
      setMentor({ status: "done", advice: await askMentor(sent) });
    } catch (e) {
      setMentor({ status: "failed", kind: e instanceof MentorUnavailable ? e.kind : "network" });
    }
  };

  const sorted = [...analysis.strengths.subjects].sort((a, b) => b.value - a.value);
  const active = FIELDS[tab ?? best.id];

  return (
    <div>
      {/* summary */}
      <section className="relative overflow-hidden bg-[linear-gradient(135deg,#1e1b4b,#312e81_55%,#4338ca)] text-white">
        <div className="pointer-events-none absolute inset-0 opacity-40 [background:radial-gradient(60%_60%_at_85%_0%,#818cf8,transparent),radial-gradient(40%_50%_at_0%_100%,#22d3ee33,transparent)]" aria-hidden="true" />
        <div className="container-page relative grid gap-8 py-12 sm:py-16 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow !text-indigo-200">{profile.name.trim() ? `${profile.name.trim()}'s results` : "Your results"}</p>
            <motion.h1 initial={reduce ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-5xl">
              You could really thrive in <span className="text-cyan-200">{best.name}</span>
            </motion.h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-indigo-100">{best.tagline} Your next best fits are {FIELDS[top3[1].field].name} and {FIELDS[top3[2].field].name}.</p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <span className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-bold ${BAND_STYLE[bestBand]}`}><BestIcon size={16} aria-hidden="true" /> {BAND_LABEL[bestBand]}</span>
              {analysis.strengths.topInterests.map((m) => <span key={m.id} className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-sm font-semibold">{m.label}</span>)}
            </div>
          </div>
          <motion.div initial={reduce ? false : { opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.15 }} className="rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-indigo-200">Your interest code</p>
            <div className="mt-3 flex gap-3" aria-label={`Interest code ${analysis.strengths.interestCode}`}>
              {analysis.strengths.topInterests.map((m, i) => (
                <motion.div key={m.id} initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.12 }} className="flex-1 rounded-2xl bg-white/15 p-3 text-center">
                  <div className="font-display text-4xl font-extrabold">{FEATURES[m.id].letter}</div>
                  <div className="mt-1 text-xs font-semibold text-indigo-100">{m.label}</div>
                </motion.div>
              ))}
            </div>
            <p className="mt-4 text-sm leading-relaxed text-indigo-100">{analysis.strengths.topInterests.map((m) => FEATURES[m.id].blurb).slice(0, 2).join(" ")}</p>
          </motion.div>
        </div>
      </section>

      {analysis.notes.length > 0 && (
        <div className="container-page mt-6">
          <div className="flex items-start gap-3 rounded-2xl border border-line bg-sun-soft p-4 text-sm" role="status">
            <Info size={18} className="mt-0.5 flex-none text-sun" aria-hidden="true" />
            <div>{analysis.notes.map((n) => <p key={n}>{n}</p>)}</div>
          </div>
        </div>
      )}

      <div className="container-page grid gap-16 py-14 sm:py-20">
        {/* strengths */}
        <Reveal>
          <SectionHead eyebrow="Your roots" title="What you enjoy and where you are strong" text="Relative to everything else you answered. A strength here means it stands out for you." />
          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            <div className="card p-6">
              <h3 className="font-display text-lg font-bold">What you enjoy</h3>
              <div className="mt-5"><Bars items={[...analysis.strengths.interests].sort((a, b) => b.value - a.value)} /></div>
            </div>
            <div className="card p-6">
              <h3 className="font-display text-lg font-bold">Your school strengths</h3>
              <div className="mt-5"><Bars items={sorted} tone="mint" /></div>
              {analysis.strengths.workStyle.length > 0 && (
                <div className="mt-6 border-t border-line pt-5">
                  <p className="text-sm font-bold">How you like to work</p>
                  <div className="mt-2.5 flex flex-wrap gap-2">{analysis.strengths.workStyle.map((m) => <span key={m.id} className="chip">{m.label}</span>)}</div>
                </div>
              )}
            </div>
          </div>
        </Reveal>

        {/* fields */}
        <Reveal>
          <SectionHead eyebrow="Where you could go" title="Career fields that fit you" text="Picked by a trained model that has learned from real occupation data. Three is a short list, not a verdict. Explore more than one." />
          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {top3.map((f, i) => {
              const info = FIELDS[f.field];
              const Icon = FIELD_ICONS[f.field];
              const band = bandFor(f.probability);
              return (
                <div key={f.field} className="card card-lift flex flex-col p-6">
                  <div className="flex items-start justify-between gap-3">
                    <span className={`grid h-12 w-12 place-items-center rounded-2xl ${TONE[info.tone].soft} ${TONE[info.tone].text}`}><Icon size={24} aria-hidden="true" /></span>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${BAND_STYLE[band]}`}>{i === 0 ? "Best fit · " : ""}{BAND_LABEL[band]}</span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-extrabold">{info.name}</h3>
                  <p className="mt-1.5 text-[0.95rem] leading-relaxed text-muted">{info.tagline}</p>
                  {f.because.length > 0 && (
                    <div className="mt-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-muted">Why it fits you</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">{f.because.map((b) => <span key={b} className="chip">{b}</span>)}</div>
                    </div>
                  )}
                  <button className="btn btn-ghost mt-6 w-full" onClick={() => openRoadmap(f.field)}>See the roadmap <ArrowRight size={16} aria-hidden="true" /></button>
                </div>
              );
            })}
          </div>
          <details className="mt-5 rounded-2xl border border-line bg-surface p-5">
            <summary className="cursor-pointer font-display font-bold">See all ten fields</summary>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {others.map((f) => (
                <li key={f.field} className="flex items-center gap-3">
                  <span className="w-44 flex-none text-sm font-semibold">{FIELDS[f.field].name}</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-line" aria-hidden="true"><span className="block h-full rounded-full bg-brand/70" style={{ width: `${Math.max(3, f.probability * 100)}%` }} /></span>
                  <span className="w-24 flex-none text-right text-xs font-semibold text-muted">{BAND_LABEL[bandFor(f.probability)]}</span>
                </li>
              ))}
            </ul>
          </details>
        </Reveal>

        {/* careers */}
        {analysis.careers.length > 0 && (
          <Reveal>
            <SectionHead eyebrow="Real careers" title="Jobs whose profile looks like yours" text="Matched against 532 occupations described by the US Department of Labor's O*NET database. Titles are the standard international names." />
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {analysis.careers.slice(0, 9).map((c) => (
                <li key={c.code} className="card flex flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-[1.05rem] font-bold leading-snug">{c.title}</h3>
                    <span className="flex-none rounded-full bg-brand-soft px-2.5 py-1 text-xs font-extrabold text-brand" aria-label={`${Math.round(c.fit * 100)} percent profile match`}>{Math.round(c.fit * 100)}%</span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-muted">{FIELDS[c.field].name} · {JOB_ZONE_LEVEL[c.jobZone] ?? "Training varies"}</p>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{c.description}</p>
                  {c.because.length > 0 && <div className="mt-3.5 flex flex-wrap gap-1.5">{c.because.map((b) => <span key={b} className="chip !text-[0.72rem]">{b}</span>)}</div>}
                  {(() => {
                    const rec = records.get(c.code);
                    const grow = rec ? growthAreas(featureRatings(session.answers), rec, 3) : [];
                    return grow.length > 0 ? <p className="mt-3 text-xs text-muted"><span className="font-bold text-brand">To grow toward this:</span> {grow.map((g) => g.label).join(", ")}</p> : null;
                  })()}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted">The percentage is how closely the job's interest and skill profile matches yours. It is not a chance of getting the job.</p>
          </Reveal>
        )}

        {/* roadmap */}
        <section ref={roadmap} aria-labelledby="road-h" className="scroll-mt-24">
          <Reveal>
            <SectionHead eyebrow="How to get there" title="Your roadmap" text="Choose a field to see the stream, subjects, courses and entrance exams for students in India." />
            <div role="tablist" aria-label="Career fields" className="mt-7 flex flex-wrap gap-2">
              {top3.map((f) => (
                <button key={f.field} role="tab" aria-selected={tab === f.field} onClick={() => setTab(f.field)} className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${tab === f.field ? "border-brand bg-brand text-on-brand" : "border-line bg-surface hover:border-brand"}`}>{FIELDS[f.field].name}</button>
              ))}
            </div>
            <div role="tabpanel" className="card mt-5 p-6 sm:p-8">
              <h3 id="road-h" className="font-display text-2xl font-extrabold">{active.name}</h3>
              <p className="mt-2 max-w-3xl leading-relaxed text-muted">{active.about}</p>
              <div className="mt-7 grid gap-6 md:grid-cols-2">
                <div><h4 className="font-display text-sm font-bold uppercase tracking-wider text-brand">Stream and subjects</h4><p className="mt-2 text-sm leading-relaxed">{active.streams}</p><ul className="mt-3 flex flex-wrap gap-1.5">{active.subjects.map((s) => <li key={s} className="chip">{s}</li>)}</ul></div>
                <div><h4 className="font-display text-sm font-bold uppercase tracking-wider text-brand">Start this month</h4><ul className="mt-2 space-y-2 text-sm leading-relaxed">{active.startNow.map((s) => <li key={s} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-mint" aria-hidden="true" />{s}</li>)}</ul></div>
                <div><h4 className="font-display text-sm font-bold uppercase tracking-wider text-brand">After school</h4><ul className="mt-2 space-y-2 text-sm leading-relaxed">{active.afterSchool.map((s) => <li key={s} className="flex gap-2"><GraduationCap size={16} className="mt-0.5 flex-none text-brand" aria-hidden="true" />{s}</li>)}</ul></div>
                <div><h4 className="font-display text-sm font-bold uppercase tracking-wider text-brand">Entrance exams to know</h4><ul className="mt-2 space-y-2 text-sm leading-relaxed">{active.exams.map((s) => <li key={s} className="flex gap-2"><Compass size={16} className="mt-0.5 flex-none text-brand" aria-hidden="true" />{s}</li>)}</ul></div>
              </div>
              <StudyPlan subjects={active.subjects} />
              <div className="mt-7 border-t border-line pt-5"><h4 className="text-sm font-bold">Example careers</h4><div className="mt-2.5 flex flex-wrap gap-2">{active.examples.map((e) => <span key={e} className="chip">{e}</span>)}</div></div>
              <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-muted"><span className="font-semibold">Also look at:</span>{active.adjacent.map((a) => <button key={a} className="font-semibold text-brand underline-offset-4 hover:underline" onClick={() => setTab(a)}>{FIELDS[a].name}</button>)}</div>
              <p className="mt-5 flex items-start gap-2 rounded-xl bg-sun-soft p-3.5 text-xs leading-relaxed"><Info size={15} className="mt-0.5 flex-none text-sun" aria-hidden="true" />Courses, exams and rules change. Always confirm on the official website before you decide.</p>
            </div>
          </Reveal>
        </section>

        {/* personal plan */}
        <Reveal>
          <SectionHead eyebrow="Your plan" title={advice.headline} />
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold ${source === "gemini" ? "bg-lilac-soft text-lilac" : "bg-line text-muted"}`}>
              <Sparkles size={14} aria-hidden="true" /> {source === "gemini" ? "Written by the Gemini AI mentor, based on your result" : "Built-in roadmap from the trained model"}
            </span>
          </div>
          <div className="mt-5 grid gap-5 lg:grid-cols-[1.15fr_1fr]">
            <div className="card p-6 sm:p-7">
              <p className="leading-relaxed">{advice.story}</p>
              <ul className="mt-5 space-y-2.5">{advice.strengthsInsight.map((s) => <li key={s} className="flex gap-2.5 text-[0.95rem] leading-relaxed"><span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-brand" aria-hidden="true" />{s}</li>)}</ul>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {advice.roadmap.map((r) => (
                  <div key={r.horizon} className="rounded-2xl bg-brand-soft p-4">
                    <h4 className="font-display text-sm font-extrabold text-brand">{r.horizon}</h4>
                    <ul className="mt-2 space-y-2 text-[0.85rem] leading-relaxed">{r.steps.map((s) => <li key={s}>{s}</li>)}</ul>
                  </div>
                ))}
              </div>
              <div className="mt-6"><p className="text-sm font-bold">Questions worth exploring</p><ul className="mt-2 space-y-1.5 text-sm text-muted">{advice.questionsToExplore.map((q) => <li key={q}>{q}</li>)}</ul></div>
              <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-muted"><Info size={14} className="mt-0.5 flex-none" aria-hidden="true" />{advice.realityCheck}</p>
            </div>

            <aside className="card h-fit p-6" aria-labelledby="mentor-h">
              <h3 id="mentor-h" className="flex items-center gap-2 font-display text-lg font-extrabold"><Sparkles size={18} className="text-lilac" aria-hidden="true" /> AI mentor</h3>
              {mentorOn === false ? (
                <p className="mt-3 text-sm leading-relaxed text-muted">The AI mentor is not connected on this site yet, so you are seeing the built-in roadmap. Everything above still comes from the trained model and the real career data.</p>
              ) : (
                <>
                  <p className="mt-3 text-sm leading-relaxed text-muted">Want a plan written just for you? Gemini reads your result and writes a personal roadmap. It is optional.</p>
                  <details className="mt-3 rounded-xl border border-line p-3 text-xs text-muted">
                    <summary className="cursor-pointer font-semibold text-ink">Exactly what is sent</summary>
                    <p className="mt-2">Your class, stream, optional note, interest code, top strengths, three career fields and six career titles. Never your name, never your answers one by one.</p>
                    <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded-lg bg-paper p-2 text-[0.68rem]">{JSON.stringify(sent, null, 2)}</pre>
                  </details>
                  <button className="btn btn-primary mt-4 w-full" onClick={ask} disabled={mentor.status === "loading" || mentorOn === null}>
                    {mentor.status === "loading" ? <><Loader2 size={17} className="animate-spin" aria-hidden="true" /> Writing your plan…</> : mentor.status === "done" ? "Ask again" : "Ask the AI mentor"}
                  </button>
                  {mentor.status === "failed" && <p className="mt-3 text-sm text-clay" role="status">{FAIL_TEXT[mentor.kind ?? "network"]} Your built-in roadmap is shown instead.</p>}
                </>
              )}
            </aside>
          </div>
        </Reveal>

        {history.length > 1 && (
          <section className="no-print card p-5" aria-labelledby="history-h">
            <h2 id="history-h" className="font-display text-lg font-extrabold">Your earlier results</h2>
            <p className="mt-1 text-sm text-muted">{describeChange(history)}</p>
            <ol className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              {[...history].reverse().map((h) => (
                <li key={h.at} className="rounded-xl border border-line p-3">
                  <span className="font-semibold">{new Date(h.at).toLocaleDateString()}</span> · code {h.interestCode}
                  <br />
                  {h.fields.map((f) => `${FIELDS[f.field as FieldId]?.name ?? f.field} ${f.percent}%`).join(" · ")}
                </li>
              ))}
            </ol>
            <p className="mt-2 text-xs text-muted">Saved in this browser only.</p>
          </section>
        )}

        {/* actions */}
        <div className="no-print flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8">
          <p className="max-w-xl text-sm text-muted">This is guidance, not a test or a promise. Interests grow, so retake it in a year, and talk it over with a teacher, parent or counsellor.</p>
          <div className="flex flex-wrap gap-3">
            <button className="btn btn-ghost" onClick={() => window.print()}><Printer size={17} aria-hidden="true" /> Print or save as PDF</button>
            <button className="btn btn-ghost" onClick={() => downloadJson(exportFileName(session.profile), buildExport(analysis, session.profile))}><Download size={17} aria-hidden="true" /> Download my results</button>
            <button className="btn btn-ghost" onClick={copySummary}>{copied ? "Copied!" : "Copy a summary"}</button>
            <Link className="btn btn-ghost" to="/careers">Explore all fields</Link>
            <button className="btn btn-primary" onClick={() => { clearSession(); navigate("/assessment"); }}><RotateCcw size={17} aria-hidden="true" /> Retake the quiz</button>
          </div>
        </div>
      </div>
    </div>
  );
}
