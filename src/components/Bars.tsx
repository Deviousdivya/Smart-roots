import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { FEATURE_ICONS } from "./icons";
import type { Measure } from "../lib/analysis";

export const levelWord = (v: number): string => (v >= 4.5 ? "Very high" : v >= 3.5 ? "High" : v >= 2.5 ? "Solid" : v >= 1.5 ? "Some" : "Low");

/** Ratings (1 to 5) as animated bars with an icon tile for each. */
export function Bars({ items, tone = "brand" }: { items: Measure[]; tone?: "brand" | "mint" | "sun" }) {
  const ref = useRef<HTMLUListElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const fill = tone === "mint" ? "bg-mint" : tone === "sun" ? "bg-sun" : "bg-brand";
  const soft = tone === "mint" ? "bg-mint-soft text-mint" : tone === "sun" ? "bg-sun-soft text-sun" : "bg-brand-soft text-brand";

  return (
    <ul ref={ref} className="grid gap-3.5">
      {items.map((m, i) => {
        const Icon = FEATURE_ICONS[m.id];
        const on = inView || reduce;
        return (
          <li key={m.id} aria-label={`${m.label}: ${m.value} out of 5, ${levelWord(m.value)}`}>
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className={`grid h-9 w-9 flex-none place-items-center rounded-xl ${soft}`}>
                <Icon size={18} strokeWidth={2.2} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-[0.95rem] font-semibold">{m.label}</span>
                  <span className="text-xs font-semibold text-muted">{levelWord(m.value)}</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
                  <motion.div
                    className={`h-full rounded-full ${fill}`}
                    initial={reduce ? false : { width: 0 }}
                    animate={{ width: on ? `${(m.value / 5) * 100}%` : 0 }}
                    transition={{ duration: 0.9, delay: 0.06 * i, ease: [0.22, 1, 0.36, 1] }}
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
