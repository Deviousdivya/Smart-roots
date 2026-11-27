import type { Tone } from "../data/traits";

/** Full class names are spelled out so Tailwind can see them. */
export const TONE: Record<Tone, { soft: string; solid: string; text: string }> = {
  sky: { soft: "bg-sky-soft", solid: "bg-sky", text: "text-sky" },
  brand: { soft: "bg-brand-soft", solid: "bg-brand", text: "text-brand" },
  lilac: { soft: "bg-lilac-soft", solid: "bg-lilac", text: "text-lilac" },
  sun: { soft: "bg-sun-soft", solid: "bg-sun", text: "text-on-sun" },
  clay: { soft: "bg-clay-soft", solid: "bg-clay", text: "text-clay" },
  pink: { soft: "bg-pink-soft", solid: "bg-pink", text: "text-pink" },
};
