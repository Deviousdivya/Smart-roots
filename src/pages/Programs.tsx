import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { RadarChart } from "../components/RadarChart";
import { PROGRAM_ICONS } from "../components/icons";
import { PROGRAM_CATALOG } from "../data/programCatalog";
import { TRAITS } from "../data/traits";
import { getPage } from "../seo/site";
import { useSeo } from "../seo/useSeo";

export default function Programs() {
  useSeo("/programs");
  const page = getPage("/programs")!;

  return (
    <div className="container-page py-12 sm:py-16">
      <p className="eyebrow">Programs</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold sm:text-5xl">{page.h1}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
        Every child learns differently. These are the four paths we match children to, and the kind of child each suits best. The
        radar shows a typical profile for each program.
      </p>

      <div className="mt-12 space-y-8">
        {PROGRAM_CATALOG.map((p) => {
          const Icon = PROGRAM_ICONS[p.slug];
          return (
            <article key={p.slug} id={p.slug} className="card scroll-mt-24 overflow-hidden">
              <div className="grid md:grid-cols-[1.4fr_1fr]">
                <div className="p-6 sm:p-9">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-brand">
                    <Icon size={26} />
                  </span>
                  <h2 className="mt-4 text-3xl font-semibold">{p.title}</h2>
                  <p className="mt-1 text-lg font-medium text-brand">{p.tagline}</p>
                  <p className="mt-4 leading-relaxed text-muted">{p.description}</p>
                  <p className="mt-4 leading-relaxed"><strong>Best for:</strong> {p.bestFor}</p>

                  <h3 className="mt-6 text-sm font-semibold uppercase tracking-wider text-muted">What children do</h3>
                  <ul className="mt-3 space-y-2">
                    {p.activities.map((a) => (
                      <li key={a} className="flex gap-2.5">
                        <Check size={18} className="mt-0.5 flex-none text-brand" aria-hidden="true" /> {a}
                      </li>
                    ))}
                  </ul>

                  <h3 className="mt-6 text-sm font-semibold uppercase tracking-wider text-muted">Favours strengths in</h3>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {p.favours.map((t) => (
                      <li key={t} className="chip">{TRAITS[t].label}</li>
                    ))}
                  </ul>
                </div>
                <div className="flex items-center justify-center border-t border-line bg-paper p-6 md:border-l md:border-t-0">
                  <RadarChart values={p.typical} size={280} label={`Typical ${p.title} profile`} />
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-14 rounded-3xl bg-brand-soft p-8 text-center sm:p-12">
        <h2 className="text-2xl font-semibold sm:text-3xl">Not sure which one fits?</h2>
        <p className="mx-auto mt-2 max-w-lg text-muted">Take the 3-minute assessment and see your child's match, with the reasons.</p>
        <Link to="/assessment" className="btn btn-primary mt-6">
          Start the free assessment <ArrowRight size={18} />
        </Link>
      </div>
    </div>
  );
}
