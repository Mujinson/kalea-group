import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

const Word = ({ word, range, progress }: { word: string; range: [number, number]; progress: MotionValue<number> }) => {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return <motion.span style={{ opacity }} className="inline-block whitespace-pre">{word} </motion.span>;
};

interface Props { text: string; eyebrow?: string; tone?: "light" | "dark"; id?: string; as?: "h2" | "p" }

/** Large statement that writes itself word by word while it crosses the screen. */
const ManifestoText = ({ text, eyebrow, tone = "light", id, as: Tag = "p" }: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(/\s+/);
  const dark = tone === "dark";

  return (
    <section id={id} className={`scroll-mt-20 px-6 py-24 md:px-12 md:py-40 ${dark ? "bg-foreground" : "bg-background"}`}>
      <div ref={ref} className="mx-auto max-w-5xl">
        {eyebrow && (
          <p className={`mb-8 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] md:text-xs ${dark ? "text-kalea-tan" : "text-foreground/60"}`}>
            <span aria-hidden className="h-px w-8 bg-kalea-tan" />{eyebrow}
          </p>
        )}
        <Tag aria-label={text} className={`font-heading text-[clamp(1.75rem,5.2vw,4.25rem)] font-light leading-[1.12] tracking-tight ${dark ? "text-kalea-tan" : "text-foreground"}`}>
          {reduce ? text : words.map((w, i) => (
            <Word key={i} word={w} progress={scrollYProgress} range={[i / words.length, Math.min(1, (i + 3) / words.length)]} />
          ))}
        </Tag>
      </div>
    </section>
  );
};

export default ManifestoText;
