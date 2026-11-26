import { motion, useReducedMotion } from "motion/react";
import { TRAIT_IDS, TRAITS, type TraitScores } from "../data/traits";

interface Props {
  values: TraitScores;
  size?: number;
  /** Short text describing the chart for screen readers. */
  label?: string;
  showLabels?: boolean;
}

const RINGS = [1, 2, 3, 4, 5];

/** Six-axis strengths radar drawn in plain SVG (no chart library). */
export function RadarChart({ values, size = 320, label, showLabels = true }: Props) {
  const reduce = useReducedMotion();
  const pad = showLabels ? 36 : 12;
  const side = showLabels ? 56 : 0;
  const c = size / 2;
  const r = c - pad;
  const n = TRAIT_IDS.length;

  const point = (i: number, value: number) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    const dist = (value / 5) * r;
    return [c + Math.cos(angle) * dist, c + Math.sin(angle) * dist] as const;
  };
  const poly = (value: (i: number) => number) =>
    TRAIT_IDS.map((_, i) => point(i, value(i)).join(",")).join(" ");

  const summary =
    label ?? `Strengths radar: ${TRAIT_IDS.map((t) => `${TRAITS[t].label} ${values[t]} out of 5`).join(", ")}.`;

  return (
    <svg viewBox={`${-side} 0 ${size + side * 2} ${size}`} width="100%" style={{ maxWidth: size + side * 2 }} role="img" aria-label={summary}>
      {RINGS.map((ring) => (
        <polygon key={ring} points={poly(() => ring)} fill="none" stroke="var(--line)" strokeWidth={ring === 5 ? 1.5 : 1} />
      ))}
      {TRAIT_IDS.map((_, i) => {
        const [x, y] = point(i, 5);
        return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="var(--line)" strokeWidth="1" />;
      })}
      <motion.g
        initial={reduce ? false : { opacity: 0, scale: 0.4 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: `${c}px ${c}px` }}
      >
        <polygon
          points={poly((i) => values[TRAIT_IDS[i]])}
          fill="var(--brand)"
          fillOpacity="0.22"
          stroke="var(--brand)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {TRAIT_IDS.map((t, i) => {
          const [x, y] = point(i, values[t]);
          return <circle key={t} cx={x} cy={y} r="4.5" fill="var(--brand)" stroke="var(--surface)" strokeWidth="2" />;
        })}
      </motion.g>
      {showLabels &&
        TRAIT_IDS.map((t, i) => {
          const [x, y] = point(i, 5.9);
          const anchor = Math.abs(x - c) < 6 ? "middle" : x > c ? "start" : "end";
          return (
            <text
              key={t}
              x={x}
              y={y}
              textAnchor={anchor}
              dominantBaseline="middle"
              fontSize="12.5"
              fontWeight="600"
              fill="var(--ink)"
            >
              {TRAITS[t].label}
            </text>
          );
        })}
    </svg>
  );
}
