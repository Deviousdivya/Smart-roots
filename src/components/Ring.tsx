import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { CountUp } from "./CountUp";

/** A circular progress ring for the match strength (0 to 1). */
export function Ring({ value, size = 132, label, onDark = false }: { value: number; size?: number; label: string; onDark?: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.round(value * 100);
  const gradId = `ring-${size}-${onDark ? "d" : "l"}`;

  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${pct} percent`}>
      <svg ref={ref} width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={onDark ? "#a5b4fc" : "var(--brand)"} />
            <stop offset="100%" stopColor={onDark ? "#67e8f9" : "var(--brand-2)"} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={onDark ? "rgba(255,255,255,0.14)" : "var(--line)"} strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: reduce ? c * (1 - value) : c }}
          animate={{ strokeDashoffset: inView || reduce ? c * (1 - value) : c }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        />
      </svg>
      <div className="absolute text-center" aria-hidden="true">
        <p className={`font-display text-3xl font-extrabold leading-none ${onDark ? "text-white" : "text-ink"}`}>
          <CountUp to={pct} suffix="%" />
        </p>
        <p className={`mt-1 text-[0.68rem] font-semibold uppercase tracking-wider ${onDark ? "text-white/70" : "text-muted"}`}>match</p>
      </div>
    </div>
  );
}
