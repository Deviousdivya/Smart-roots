import { Link } from "react-router-dom";
import { ArrowRight, Brain, ClipboardList, Cpu, Database, Github, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { Reveal } from "../components/Reveal";
import { MODEL } from "../ml/runtime";
import { useSeo } from "../seo/useSeo";

const pct = (n: number) => `${Math.round(n * 100)}%`;
const m = MODEL.metrics;
const chosen = m.evaluation[m.chosen];
const baseline = m.evaluation["nearest_field_average (no learning)"];

const LADDER = [
  { icon: ClipboardList, title: "1. You answer 27 statements", text: "About interests, school strengths and how you like to work. Takes around five minutes and never leaves your device." },
  { icon: Cpu, title: "2. A trained model reads them", text: "It runs in your browser. It turns your answers into relative strengths, scores ten career fields, and matches you to real occupations.", tag: "Always works" },
  { icon: Sparkles, title: "3. An AI mentor can write your plan", text: "Optional. Google's Gemini reads your result and writes a personal roadmap. You see exactly what is sent first.", tag: "Optional" },
  { icon: Brain, title: "4. If anything fails, you still get an answer", text: "No internet, no AI key, a busy server: the built-in roadmap appears instead. If even the model fails, a rule-based comparison takes over.", tag: "Fallback ladder" },
];

export default function About() {
  useSeo("/about");
  return (
    <div>
      <section className="bg-[linear-gradient(135deg,#1e1b4b,#312e81_60%,#4338ca)] text-white">
        <div className="container-page py-16 sm:py-24">
          <p className="eyebrow !text-indigo-200">About Smartroots</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight text-white sm:text-5xl">Helping students find their roots, and see where they can grow.</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-indigo-100">
            At 15, most students are asked to choose a stream, and soon a career, with very little information about themselves. Smartroots asks a few honest questions, reads the answers with a model trained on real career data, and shows where your natural strengths could lead.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/assessment" className="btn btn-primary">Take the quiz <ArrowRight size={18} aria-hidden="true" /></Link>
            <Link to="/careers" className="btn !border-white/30 !text-white hover:!bg-white/10">Explore careers</Link>
          </div>
        </div>
      </section>

      <div className="container-page grid gap-20 py-16 sm:py-24">
        <Reveal>
          <div className="max-w-3xl">
            <p className="eyebrow">The idea</p>
            <h2 className="mt-2 text-3xl font-extrabold">A career conversation that starts with you</h2>
            <div className="mt-5 grid gap-4 text-[1.02rem] leading-relaxed text-muted">
              <p>A good career choice sits where three things meet: what you enjoy, what you are good at, and what the world offers. Most advice covers only one of them, or is the same for everyone.</p>
              <p>Smartroots measures the first two with a short questionnaire, and compares them with how real occupations are described. The result is not a verdict. It is a short list of fields and careers to explore, a roadmap for the Indian education system, and honest notes on what the result can and cannot tell you.</p>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div>
            <p className="eyebrow">How it works</p>
            <h2 className="mt-2 text-3xl font-extrabold">Four steps, and a safety net</h2>
            <ol className="mt-8 grid gap-4 md:grid-cols-2">
              {LADDER.map((s) => (
                <li key={s.title} className="card flex gap-4 p-6">
                  <span className="grid h-12 w-12 flex-none place-items-center rounded-2xl bg-brand-soft text-brand"><s.icon size={24} aria-hidden="true" /></span>
                  <div>
                    <h3 className="font-display text-lg font-extrabold">{s.title}</h3>
                    <p className="mt-1.5 text-[0.95rem] leading-relaxed text-muted">{s.text}</p>
                    {s.tag && <span className="chip mt-3">{s.tag}</span>}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>

        <Reveal>
          <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <p className="eyebrow">The data</p>
              <h2 className="mt-2 text-3xl font-extrabold">Built on real occupations, not guesses</h2>
              <p className="mt-4 leading-relaxed text-muted">The model learns from O*NET, the US Department of Labor's database of how occupations are described. For {m.occupations} occupations that usually need training or a degree, it records interests, knowledge areas and work styles that were measured by researchers and workers.</p>
              <p className="mt-4 leading-relaxed text-muted">No public data records which careers real students should choose, so students are <strong className="text-ink">simulated around real occupation profiles</strong>, with the exaggeration and noise that real self-ratings have. That means the model learns the genuine link between a profile and a career field, but it has not been tested on real students' later lives.</p>
              <p className="mt-4 flex items-start gap-2 text-sm text-muted"><Database size={16} className="mt-0.5 flex-none" aria-hidden="true" /> Occupation titles are the standard US names. The Indian pathways (streams, courses, exams) were written by hand and need checking against official sources.</p>
            </div>
            <div className="card p-6 sm:p-7">
              <h3 className="font-display text-lg font-extrabold">How well does it work?</h3>
              <p className="mt-1 text-sm text-muted">Tested on {m.heldOutOccupations} occupations the model never saw, with ten fields to choose from.</p>
              <dl className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-brand-soft p-4"><dt className="text-xs font-bold uppercase tracking-wider text-muted">Right field in the top 3</dt><dd className="mt-1 font-display text-3xl font-extrabold text-brand">{pct(chosen.top3)}</dd></div>
                <div className="rounded-2xl bg-brand-soft p-4"><dt className="text-xs font-bold uppercase tracking-wider text-muted">Top pick is right</dt><dd className="mt-1 font-display text-3xl font-extrabold text-brand">{pct(chosen.top1)}</dd></div>
                <div className="rounded-2xl bg-mint-soft p-4"><dt className="text-xs font-bold uppercase tracking-wider text-muted">Top 3 with precise answers</dt><dd className="mt-1 font-display text-3xl font-extrabold text-mint">{pct(m.reference.noise_free_answers_top3)}</dd></div>
                <div className="rounded-2xl bg-sun-soft p-4"><dt className="text-xs font-bold uppercase tracking-wider text-muted">Simple average-profile rule</dt><dd className="mt-1 font-display text-3xl font-extrabold text-sun">{pct(baseline.top3)}</dd><dd className="text-xs text-muted">top 3</dd></div>
              </dl>
              <p className="mt-5 text-sm leading-relaxed text-muted">The honest reading: fields overlap (a data scientist and a biologist share traits), and self-ratings are noisy, so the model is a good guide to a <em>short list</em>, not a single answer. More advanced models did no better ({pct(m.reference.gradient_boosting_top1)} top pick), so the limit is the data, not the maths. That is why you see three fields, careers with a match score, and a reminder to explore.</p>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div className="grid gap-5 md:grid-cols-3">
            {[
              { icon: Lock, title: "Private by default", text: "Your answers are kept in your browser. Nothing is uploaded unless you ask the AI mentor, and even then your name and individual answers stay home." },
              { icon: ShieldCheck, title: "Honest about limits", text: "This is guidance, not a psychometric test. It cannot know your family situation, finances, health or luck, and it will not promise a job or an admission." },
              { icon: Sparkles, title: "Built to be questioned", text: "Every result shows why a field fits, how strong the match is, and what to check next. You decide what to do with it." },
            ].map((c) => (
              <div key={c.title} className="card p-6">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand"><c.icon size={22} aria-hidden="true" /></span>
                <h3 className="mt-4 font-display text-lg font-extrabold">{c.title}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{c.text}</p>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal>
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="card p-6 sm:p-8">
              <h2 className="font-display text-2xl font-extrabold">Built with</h2>
              <ul className="mt-4 space-y-2 text-[0.95rem] text-muted">
                <li><strong className="text-ink">Front end:</strong> React 19, TypeScript, Vite, Tailwind CSS, Motion</li>
                <li><strong className="text-ink">Model:</strong> trained in Python with scikit-learn, exported to JSON and run in the browser</li>
                <li><strong className="text-ink">Data:</strong> O*NET 31.0 (CC BY 4.0)</li>
                <li><strong className="text-ink">AI mentor:</strong> Google Gemini through a small server function on Vercel</li>
                <li><strong className="text-ink">Tests:</strong> the browser model is checked against scikit-learn, and every fallback step is tested</li>
              </ul>
              <a href="https://github.com/Deviousdivya/Smart-roots" className="btn btn-ghost mt-6" rel="noopener"><Github size={17} aria-hidden="true" /> Read the source</a>
            </div>
            <div className="card p-6 sm:p-8">
              <h2 className="font-display text-2xl font-extrabold">Who made it</h2>
              <p className="mt-4 leading-relaxed text-muted">Smartroots is built by <strong className="text-ink">Divya Bharat</strong>, a computer-science student and full-stack developer from Ghaziabad, as a project to make career guidance clearer and more honest for students.</p>
              <p className="mt-4 text-sm leading-relaxed text-muted">Have an idea, found a mistake in a pathway, or want to help improve it? Open an issue on GitHub.</p>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <p className="max-w-4xl text-xs leading-relaxed text-muted">
            This project uses information from the O*NET 31.0 Database by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA), used under the CC BY 4.0 license. O*NET® is a trademark of USDOL/ETA. Smartroots has modified the information (selected occupations, combined and rescaled measures). USDOL/ETA has not approved, endorsed or tested these modifications.
          </p>
        </Reveal>
      </div>
    </div>
  );
}
