import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Search, Star } from "lucide-react";
import { FIELD_ICONS } from "../components/icons";
import { Reveal } from "../components/Reveal";
import { TONE } from "../components/tones";
import { FIELDS, FIELD_IDS, JOB_ZONE_LEVEL, type FieldId } from "../data/fields";
import { searchCareers } from "../lib/careerSearch";
import { compareCareers } from "../lib/compare";
import { shortlistCsv, shortlistText } from "../lib/shortlistExport";
import { similarCareers } from "../lib/similar";
import { clearShortlist, loadShortlist, toggleShortlist } from "../lib/shortlist";
import { loadCareers, type CareerRecord } from "../ml/runtime";
import { useSeo } from "../seo/useSeo";

function Compare({ list }: { list: CareerRecord[] }) {
  const [ia, setIa] = useState(0);
  const [ib, setIb] = useState(1);
  const a = list[Math.min(ia, list.length - 1)];
  const b = list[Math.min(ib, list.length - 1)];
  const result = a && b && a !== b ? compareCareers(a, b) : null;
  const pick = (value: number, set: (n: number) => void, label: string) => (
    <label className="text-sm font-semibold">
      <span className="sr-only">{label}</span>
      <select className="field !py-2" value={value} onChange={(e) => set(Number(e.target.value))}>
        {list.map((c, i) => <option key={c.c} value={i}>{c.t}</option>)}
      </select>
    </label>
  );
  return (
    <div className="mt-5 border-t border-line pt-4">
      <h3 className="font-display text-base font-extrabold">Compare two careers</h3>
      <div className="mt-2 flex flex-wrap gap-2">{pick(ia, setIa, "First career")}{pick(ib, setIb, "Second career")}</div>
      {!result ? <p className="mt-2 text-sm text-muted">Pick two different careers.</p> : (
        <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2" aria-live="polite">
          <div>
            <h4 className="font-bold text-brand">Both lean on</h4>
            <p className="mt-1">{result.shared.length ? result.shared.map((g) => g.label).join(", ") : "Nothing in common stands out."}</p>
          </div>
          <div>
            <h4 className="font-bold text-brand">Biggest differences</h4>
            <ul className="mt-1 space-y-0.5">
              {result.differences.map((g) => <li key={g.feature}>{g.label}: more for <strong>{g.diff > 0 ? a.t : b.t}</strong></li>)}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

function saveFile(name: string, type: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function StarButton({ career, saved, onToggle }: { career: CareerRecord; saved: boolean; onToggle: (code: string) => void }) {
  return (
    <button type="button" onClick={() => onToggle(career.c)} aria-pressed={saved} aria-label={`${saved ? "Remove" : "Save"} ${career.t} ${saved ? "from" : "to"} my shortlist`} className="rounded-full p-1 text-muted hover:text-brand">
      <Star size={16} className={saved ? "fill-current text-brand" : ""} aria-hidden="true" />
    </button>
  );
}

export default function Careers() {
  useSeo("/careers");
  const [careers, setCareers] = useState<CareerRecord[]>([]);
  const [open, setOpen] = useState<FieldId | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [query, setQuery] = useState("");
  const [fieldFilter, setFieldFilter] = useState<FieldId | "">("");
  const [zoneFilter, setZoneFilter] = useState(0);
  const [saved, setSaved] = useState<string[]>(() => loadShortlist());
  const toggle = (code: string) => setSaved(toggleShortlist(code));
  const savedCareers = careers.filter((c) => saved.includes(c.c));
  const [similarOf, setSimilarOf] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    loadCareers().then((c) => live && setCareers(c)).catch(() => undefined);
    return () => { live = false; };
  }, []);

  const byField = useMemo(() => {
    const m = {} as Record<FieldId, CareerRecord[]>;
    for (const id of FIELD_IDS) m[id] = careers.filter((c) => c.f === id).sort((a, b) => a.t.localeCompare(b.t));
    return m;
  }, [careers]);

  const q = query.trim().toLowerCase();
  const found = searchCareers(careers, query, { field: fieldFilter || null, zone: zoneFilter || null });

  return (
    <div className="container-page py-12 sm:py-16">
      <div className="max-w-3xl">
        <p className="eyebrow">Explore</p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-5xl">Ten career fields, 532 real careers</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted">Not sure where to look? Browse every field with its stream, subjects, courses and entrance exams for students in India, or take the quiz and let the model suggest where to start.</p>
        <Link to="/assessment" className="btn btn-primary mt-6">Take the quiz <ArrowRight size={18} aria-hidden="true" /></Link>
      </div>

      <div className="mt-10 max-w-xl">
        <label htmlFor="search" className="sr-only">Search careers</label>
        <div className="relative">
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input id="search" className="field !pl-11" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search careers: nurse, pilot, game, teacher…" disabled={!careers.length} />
        </div>
        <div className="mt-3 flex flex-wrap gap-3">
          <label className="text-sm font-semibold">
            <span className="sr-only">Filter by field</span>
            <select className="field !py-2" value={fieldFilter} onChange={(e) => setFieldFilter(e.target.value as FieldId | "")}>
              <option value="">All fields</option>
              {FIELD_IDS.map((id) => <option key={id} value={id}>{FIELDS[id].name}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold">
            <span className="sr-only">Filter by education needed</span>
            <select className="field !py-2" value={zoneFilter} onChange={(e) => setZoneFilter(Number(e.target.value))}>
              <option value={0}>Any education level</option>
              {Object.entries(JOB_ZONE_LEVEL).map(([z, label]) => <option key={z} value={z}>{label}</option>)}
            </select>
          </label>
        </div>
        {q.length >= 2 && (
          <div className="card mt-3 p-3" role="region" aria-label="Search results" aria-live="polite">
            {found.length === 0 ? <p className="p-2 text-sm text-muted">No careers match “{query}”.</p> : (
              <ul className="divide-y divide-line">
                {found.map((c) => (
                  <li key={c.c} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 p-2.5">
                    <span className="flex items-center gap-1"><StarButton career={c} saved={saved.includes(c.c)} onToggle={toggle} /><span className="font-display text-[0.95rem] font-bold">{c.t}</span></span>
                    <span className="text-xs font-semibold text-muted">{FIELDS[c.f].name} · {JOB_ZONE_LEVEL[c.z]}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {savedCareers.length > 0 && (
        <section className="card mt-8 max-w-xl p-5" aria-labelledby="shortlist-h">
          <div className="flex items-center justify-between gap-3">
            <h2 id="shortlist-h" className="font-display text-lg font-extrabold">My shortlist ({savedCareers.length})</h2>
            <button className="text-sm font-semibold text-brand hover:underline" onClick={() => { clearShortlist(); setSaved([]); }}>Clear</button>
          </div>
          <ul className="mt-3 divide-y divide-line">
            {savedCareers.map((c) => (
              <li key={c.c} className="flex flex-wrap items-baseline justify-between gap-x-3 py-2">
                <span className="flex items-center gap-1"><StarButton career={c} saved onToggle={toggle} /><span className="font-display text-[0.95rem] font-bold">{c.t}</span></span>
                <span className="text-xs font-semibold text-muted">{FIELDS[c.f].name} · {JOB_ZONE_LEVEL[c.z]}</span>
                <div className="w-full pl-7">
                  <button type="button" className="text-xs font-semibold text-brand hover:underline" aria-expanded={similarOf === c.c} onClick={() => setSimilarOf(similarOf === c.c ? null : c.c)}>
                    {similarOf === c.c ? "Hide similar careers" : "Show similar careers"}
                  </button>
                  {similarOf === c.c && (
                    <ul className="mt-1.5 flex flex-wrap gap-1.5" aria-label={`Careers similar to ${c.t}`}>
                      {similarCareers(careers, c.c, 5).map((s) => <li key={s.c} className="chip">{s.t}</li>)}
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ul>
          {savedCareers.length >= 2 && <Compare list={savedCareers} />}
          <div className="mt-3 flex flex-wrap gap-3 text-sm font-semibold">
            <button className="text-brand hover:underline" onClick={() => navigator.clipboard?.writeText(shortlistText(savedCareers)).catch(() => undefined)}>Copy as text</button>
            <button className="text-brand hover:underline" onClick={() => saveFile("smartroots-shortlist.csv", "text/csv", shortlistCsv(savedCareers))}>Download CSV</button>
          </div>
          <p className="mt-3 text-xs text-muted">Saved in this browser only.</p>
        </section>
      )}

      <div className="mt-12 grid gap-5 md:grid-cols-2">
        {FIELD_IDS.map((id, i) => {
          const f = FIELDS[id];
          const Icon = FIELD_ICONS[id];
          const isOpen = open === id;
          const list = byField[id] ?? [];
          const shown = showAll ? list : list.slice(0, 10);
          return (
            <Reveal key={id} delay={(i % 2) * 0.06}>
              <article id={id} className="card h-full p-6">
                <div className="flex items-start gap-4">
                  <span className={`grid h-12 w-12 flex-none place-items-center rounded-2xl ${TONE[f.tone].soft} ${TONE[f.tone].text}`}><Icon size={24} aria-hidden="true" /></span>
                  <div>
                    <h2 className="font-display text-xl font-extrabold">{f.name}</h2>
                    <p className="mt-1 text-[0.95rem] leading-relaxed text-muted">{f.tagline}</p>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-1.5">{f.examples.slice(0, 4).map((e) => <span key={e} className="chip">{e}</span>)}</div>
                <button className="mt-5 inline-flex items-center gap-1.5 font-display text-sm font-bold text-brand hover:underline" aria-expanded={isOpen} aria-controls={`${id}-more`} onClick={() => { setOpen(isOpen ? null : id); setShowAll(false); }}>
                  {isOpen ? "Hide the roadmap" : "See the roadmap"} <ArrowRight size={15} className={`transition ${isOpen ? "rotate-90" : ""}`} aria-hidden="true" />
                </button>
                {isOpen && (
                  <div id={`${id}-more`} className="mt-5 grid gap-5 border-t border-line pt-5 text-sm leading-relaxed">
                    <p>{f.about}</p>
                    <div><h3 className="font-display font-bold text-brand">Stream</h3><p className="mt-1">{f.streams}</p></div>
                    <div><h3 className="font-display font-bold text-brand">Subjects to focus on</h3><p className="mt-1">{f.subjects.join(", ")}</p></div>
                    <div><h3 className="font-display font-bold text-brand">After school</h3><ul className="mt-1 list-disc space-y-1 pl-5">{f.afterSchool.map((x) => <li key={x}>{x}</li>)}</ul></div>
                    <div><h3 className="font-display font-bold text-brand">Entrance exams</h3><ul className="mt-1 list-disc space-y-1 pl-5">{f.exams.map((x) => <li key={x}>{x}</li>)}</ul></div>
                    {list.length > 0 && (
                      <div>
                        <h3 className="font-display font-bold text-brand">{list.length} real careers in this field</h3>
                        <ul className="mt-2 grid gap-x-4 gap-y-1 sm:grid-cols-2">{shown.map((c) => <li key={c.c} className="flex items-center gap-1"><StarButton career={c} saved={saved.includes(c.c)} onToggle={toggle} />{c.t}</li>)}</ul>
                        {list.length > 10 && <button className="mt-2 font-semibold text-brand hover:underline" onClick={() => setShowAll(!showAll)}>{showAll ? "Show fewer" : `Show all ${list.length}`}</button>}
                      </div>
                    )}
                    <p className="rounded-xl bg-sun-soft p-3 text-xs">Courses, exams and rules change. Always confirm on the official website.</p>
                  </div>
                )}
              </article>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
