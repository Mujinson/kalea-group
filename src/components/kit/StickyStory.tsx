import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "@/i18n/useTranslation";
import { kitCopy } from "./kitCopy";

export interface StoryStep { title: string; text: string; image: string; alt: string; label?: string; position?: string }
interface Props { steps: StoryStep[]; eyebrow?: string; title?: string; id?: string }

/**
 * Scroll story: on desktop the picture stays still and changes while the chapters scroll past;
 * on phones every chapter is a picture followed by its text, in normal flow.
 */
const StickyStory = ({ steps, eyebrow, title, id }: Props) => {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const { language } = useTranslation();
  const k = kitCopy(language);

  return (
    <section id={id} className="scroll-mt-20 bg-foreground text-kalea-cream">
      {(eyebrow || title) && (
        <div className="mx-auto max-w-7xl px-6 pt-20 md:px-12 md:pt-32">
          {eyebrow && (
            <p className="mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-kalea-tan md:text-xs">
              <span aria-hidden className="h-px w-8 bg-kalea-tan" />{eyebrow}
            </p>
          )}
          {title && <h2 className="max-w-3xl font-heading text-[clamp(2rem,5vw,4rem)] font-light leading-[1.05] text-kalea-tan">{title}</h2>}
        </div>
      )}

      <div className="mx-auto grid max-w-7xl gap-x-16 px-6 pb-20 md:px-12 lg:grid-cols-2 lg:pb-0">
        <div className="hidden lg:block">
          <div className="sticky top-0 flex h-screen items-center">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] bg-kalea-cream/5">
              {steps.map((s, i) => (
                <img
                  key={s.title} src={s.image} alt="" aria-hidden loading="lazy" decoding="async"
                  style={{ objectPosition: s.position ?? "center" }}
                  className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[900ms] ease-out ${i === active ? "opacity-100 scale-100" : "opacity-0 scale-105"}`}
                />
              ))}
              <p className="absolute bottom-5 left-6 font-heading text-sm tabular-nums text-kalea-cream">
                {String(active + 1).padStart(2, "0")}<span className="text-kalea-cream/50"> / {String(steps.length).padStart(2, "0")}</span>
              </p>
            </div>
          </div>
        </div>

        <ol className="list-none">
          {steps.map((s, i) => (
            <motion.li
              key={s.title}
              onViewportEnter={() => setActive(i)}
              viewport={{ amount: 0.6 }}
              className="flex flex-col justify-center py-10 lg:min-h-[85vh] lg:py-0"
            >
              <div className="relative mb-7 aspect-[4/3] overflow-hidden rounded-2xl bg-kalea-cream/5 lg:hidden">
                <img src={s.image} alt={s.alt} loading="lazy" decoding="async" style={{ objectPosition: s.position ?? "center" }} className="absolute inset-0 h-full w-full object-cover" />
              </div>
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.28em] text-kalea-tan md:text-xs">
                  <span className="sr-only">{k.step} </span>{String(i + 1).padStart(2, "0")}{s.label ? ` — ${s.label}` : ""}
                </p>
                <h3 className="mb-5 font-heading text-[clamp(1.75rem,3.6vw,3rem)] font-light leading-[1.08] text-kalea-tan">{s.title}</h3>
                <p className="max-w-md text-base font-light leading-relaxed text-kalea-cream/80 md:text-lg">{s.text}</p>
              </motion.div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default StickyStory;
