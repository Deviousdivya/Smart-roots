import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { TRAIT_IDS, TRAITS, type TraitScores } from "../data/traits";
import { levelWord } from "../lib/assessment";
import { TRAIT_ICONS } from "./icons";
import { TONE } from "./tones";

/** The six trait ratings as animated bars with an icon tile for each. */
export function PowerBars({ values, showLevel = true }: { values: TraitScores; showLevel?: boolean }) {
  const ref = useRef<HTMLUListElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();

  return (
    <ul ref={ref} className="grid gap-4">
      {TRAIT_IDS.map((id, i) => {
        const t = TRAITS[id];
        const tone = TONE[t.tone];
        const Icon = TRAIT_ICONS[id];
        const v = values[id];
        const on = inView || reduce;
        return (
          <li key={id} aria-label={`${t.label}: ${v} out of 5, ${levelWord(v)}`}>
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className={`grid h-9 w-9 flex-none place-items-center rounded-xl ${tone.soft} ${tone.text}`}>
                <Icon size={18} strokeWidth={2.2} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-[0.95rem] font-semibold">{t.label}</span>
                  {showLevel && <span className="text-sm font-medium text-muted">{levelWord(v)}</span>}
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
                  <motion.div
                    className={`h-full rounded-full ${tone.solid}`}
                    initial={{ width: reduce ? `${(v / 5) * 100}%` : 0 }}
                    animate={{ width: on ? `${(v / 5) * 100}%` : 0 }}
                    transition={{ duration: 0.9, delay: 0.1 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
