import { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";

const COLORS = ["var(--sun)", "var(--clay)", "var(--sky)", "var(--lilac)", "var(--pink)", "var(--brand)"];

/** A short burst of confetti for the reveal. Skipped for people who prefer reduced motion. */
export function Confetti({ pieces = 36 }: { pieces?: number }) {
  const reduce = useReducedMotion();
  const items = useMemo(
    () =>
      Array.from({ length: pieces }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        drift: (Math.random() - 0.5) * 220,
        rotate: Math.random() * 720 - 360,
        delay: Math.random() * 0.35,
        size: 8 + Math.random() * 8,
        color: COLORS[i % COLORS.length],
        round: i % 3 === 0,
      })),
    [pieces],
  );
  if (reduce) return null;
  return (
    <div aria-hidden="true" className="no-print pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {items.map((p) => (
        <motion.span
          key={p.id}
          initial={{ y: -30, x: 0, opacity: 1, rotate: 0 }}
          animate={{ y: "105vh", x: p.drift, opacity: [1, 1, 0], rotate: p.rotate }}
          transition={{ duration: 2.4 + Math.random() * 1.2, delay: p.delay, ease: [0.2, 0.6, 0.4, 1] }}
          style={{
            position: "absolute",
            left: `${p.x}%`,
            top: 0,
            width: p.size,
            height: p.round ? p.size : p.size * 0.5,
            background: p.color,
            borderRadius: p.round ? "50%" : 2,
            border: "1.5px solid var(--edge)",
          }}
        />
      ))}
    </div>
  );
}
