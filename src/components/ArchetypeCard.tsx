import type { ReactNode } from "react";
import type { ProgramCatalogItem } from "../data/programCatalog";
import { TONE } from "./tones";

interface Props {
  program: ProgramCatalogItem;
  name: string;
  kicker: string;
  size?: "md" | "lg";
  children?: ReactNode;
}

/** The big, friendly "this is your child's learning style" card. */
export function ArchetypeCard({ program, name, kicker, size = "md", children }: Props) {
  const tone = TONE[program.tone];
  const big = size === "lg";
  return (
    <section className={`pop overflow-hidden ${tone.soft}`} aria-label={`${name}'s learning style`}>
      <div className={big ? "p-7 sm:p-10" : "p-6 sm:p-7"}>
        <p className="eyebrow !text-ink/80" style={{ color: "var(--ink)" }}>{kicker}</p>
        <div className="mt-4 flex items-center gap-4 sm:gap-6">
          <span
            aria-hidden="true"
            className={`wiggle grid flex-none place-items-center rounded-full border-[3px] border-edge bg-surface ${big ? "h-24 w-24 text-6xl sm:h-32 sm:w-32 sm:text-7xl" : "h-16 w-16 text-4xl"}`}
          >
            {program.emoji}
          </span>
          <h2 className={`font-display font-bold leading-[1.05] ${big ? "text-4xl sm:text-6xl" : "text-2xl sm:text-3xl"}`}>
            {program.archetype}
          </h2>
        </div>
        <p className={`mt-5 leading-relaxed ${big ? "max-w-xl text-lg sm:text-xl" : "text-base"}`}>
          {program.blurb.replace("{name}", name)}
        </p>
        {children}
      </div>
    </section>
  );
}
