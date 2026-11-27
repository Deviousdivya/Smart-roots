import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { PowerBars } from "../components/PowerBars";
import { TONE } from "../components/tones";
import { PROGRAM_CATALOG } from "../data/programCatalog";
import { TRAITS } from "../data/traits";
import { getPage } from "../seo/site";
import { useSeo } from "../seo/useSeo";

export default function Programs() {
  useSeo("/programs");
  const page = getPage("/programs")!;

  return (
    <div className="dots">
      <div className="container-page py-12 sm:py-16">
        <p className="eyebrow">Learner types</p>
        <h1 className="mt-2 max-w-3xl text-4xl font-bold sm:text-6xl">{page.h1}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
          Every child learns differently. Here are the four learning styles we match children to, and the program that fits each one best.
        </p>

        <div className="mt-12 space-y-10">
          {PROGRAM_CATALOG.map((p) => {
            const tone = TONE[p.tone];
            return (
              <article key={p.slug} id={p.slug} className={`pop scroll-mt-28 overflow-hidden ${tone.soft}`}>
                <div className="grid md:grid-cols-[1.35fr_1fr]">
                  <div className="p-6 sm:p-9">
                    <div className="flex items-center gap-4">
                      <span className="wiggle grid h-20 w-20 flex-none place-items-center rounded-full border-[3px] border-edge bg-surface text-5xl" aria-hidden="true">
                        {p.emoji}
                      </span>
                      <div>
                        <h2 className="text-3xl font-bold leading-tight sm:text-4xl">{p.archetype}</h2>
                        <p className="font-bold text-muted">{p.title}</p>
                      </div>
                    </div>
                    <p className="mt-5 text-lg leading-relaxed">{p.blurb.replace("{name}", "Your child")}</p>
                    <p className="mt-3 leading-relaxed"><strong>Learns best with:</strong> {p.learnsBest}</p>
                    <p className="mt-3 leading-relaxed"><strong>The program:</strong> {p.description}</p>

                    <h3 className="mt-6 font-display text-lg font-semibold">What children do</h3>
                    <ul className="mt-2 space-y-2">
                      {p.activities.map((a) => (
                        <li key={a} className="flex gap-2.5 font-semibold">
                          <Check size={20} className="mt-0.5 flex-none" aria-hidden="true" /> {a}
                        </li>
                      ))}
                    </ul>

                    <h3 className="mt-6 font-display text-lg font-semibold">Often strongest in</h3>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {p.favours.map((t) => (
                        <li key={t} className="chip !bg-surface">{TRAITS[t].emoji} {TRAITS[t].label}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="border-t-[2.5px] border-edge bg-surface p-6 sm:p-8 md:border-l-[2.5px] md:border-t-0">
                    <h3 className="font-display text-lg font-semibold">A typical profile</h3>
                    <div className="mt-4">
                      <PowerBars values={p.typical} showLevel={false} />
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="pop mt-14 bg-sun p-8 text-center text-on-sun sm:p-12">
          <h2 className="text-3xl font-bold !text-on-sun sm:text-4xl">Not sure which one is yours?</h2>
          <p className="mx-auto mt-2 max-w-lg text-lg">Six quick taps and you will know.</p>
          <Link to="/assessment" className="btn btn-primary mt-6">
            Start the quiz <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </div>
  );
}
