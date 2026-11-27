import { TRAIT_IDS, TRAITS, type TraitScores } from "../data/traits";
import { levelWord } from "../lib/assessment";
import { TONE } from "./tones";

/** A "character sheet" of the six traits: five pips each, coloured by trait. */
export function PowerBars({ values, showLevel = true }: { values: TraitScores; showLevel?: boolean }) {
  return (
    <ul className="grid gap-3.5">
      {TRAIT_IDS.map((id) => {
        const t = TRAITS[id];
        const tone = TONE[t.tone];
        const v = values[id];
        return (
          <li key={id} className="flex items-center gap-3" aria-label={`${t.label}: ${v} out of 5, ${levelWord(v)}`}>
            <span
              aria-hidden="true"
              className={`grid h-11 w-11 flex-none place-items-center rounded-2xl border-2 border-edge text-xl ${tone.soft}`}
            >
              {t.emoji}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-display text-base font-semibold">{t.label}</span>
                {showLevel && <span className="text-sm font-bold text-muted">{levelWord(v)}</span>}
              </div>
              <div className="mt-1.5 grid grid-cols-5 gap-1.5" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((n) => (
                  <span
                    key={n}
                    className={`h-3 rounded-full border-2 border-edge ${n <= v ? tone.solid : "bg-paper"}`}
                  />
                ))}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
