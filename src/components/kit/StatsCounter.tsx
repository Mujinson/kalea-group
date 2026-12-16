import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { useTranslation } from "@/i18n/useTranslation";
import { kitCopy } from "./kitCopy";

/** `value: null` marks a figure the owner still has to provide: it is shown as an empty slot, never invented. */
export interface Stat { value: number | null; label: string; prefix?: string; suffix?: string }

const Figure = ({ stat }: { stat: Stat }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(0);
  const { language } = useTranslation();

  useEffect(() => {
    if (stat.value == null || !inView) return;
    if (reduce) { setShown(stat.value); return; }
    const controls = animate(0, stat.value, { duration: 1.6, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setShown(Math.round(v)) });
    return () => controls.stop();
  }, [inView, reduce, stat.value]);

  if (stat.value == null) {
    return (
      <span ref={ref} data-placeholder className="inline-block rounded-md border border-dashed border-current px-4 opacity-40" title={kitCopy(language).toFill}>
        —<span className="sr-only">{kitCopy(language).toFill}</span>
      </span>
    );
  }
  return <span ref={ref} className="tabular-nums">{stat.prefix}{shown.toLocaleString(language)}{stat.suffix && <span className="ml-1 text-[0.45em] align-baseline text-kalea-tan">{stat.suffix}</span>}</span>;
};

interface Props { stats: Stat[]; tone?: "light" | "dark" }

/** Figures that count up when they enter the screen. */
const StatsCounter = ({ stats, tone = "light" }: Props) => {
  const line = tone === "dark" ? "border-kalea-cream/20" : "border-foreground/20";
  return (
  <section className={`px-6 py-16 md:px-12 md:py-24 ${tone === "dark" ? "bg-foreground text-kalea-cream" : "bg-background text-foreground"}`}>
    <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className={`flex flex-col-reverse border-t pt-5 ${line}`}>
          <dt className="mt-3 text-xs uppercase tracking-[0.2em] opacity-70 md:text-sm">{s.label}</dt>
          <dd className="font-heading text-[clamp(2.75rem,8vw,6rem)] font-light leading-none"><Figure stat={s} /></dd>
        </div>
      ))}
    </dl>
  </section>
  );
};

export default StatsCounter;
