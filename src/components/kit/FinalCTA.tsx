import { motion, useReducedMotion } from "framer-motion";
import bgDefault from "@/assets/bg-cta-collabora.png";
import MagneticButton from "./MagneticButton";

interface Cta { text: string; link: string }
interface Props { title: string; text?: string; eyebrow?: string; primary: Cta; secondary?: Cta; image?: string; imageAlt?: string }

/** Full-screen closing call to action over a photograph. */
const FinalCTA = ({ title, text, eyebrow, primary, secondary, image = bgDefault, imageAlt = "" }: Props) => {
  const reduce = useReducedMotion();
  return (
    <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-foreground px-6 py-24 text-center">
      <img src={image} alt={imageAlt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      <div aria-hidden className="absolute inset-0 bg-foreground/60" />
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto max-w-4xl"
      >
        {eyebrow && <p className="mb-6 text-[11px] font-medium uppercase tracking-[0.28em] text-kalea-cream/80 md:text-xs">{eyebrow}</p>}
        <h2 className="font-heading text-[clamp(2.25rem,7vw,5.5rem)] font-light leading-[1.02] tracking-tight text-kalea-tan">{title}</h2>
        {text && <p className="mx-auto mt-6 max-w-xl text-base font-light leading-relaxed text-kalea-cream/85 md:text-lg">{text}</p>}
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <MagneticButton to={primary.link} tone="light">{primary.text}</MagneticButton>
          {secondary && <MagneticButton to={secondary.link} tone="ghost">{secondary.text}</MagneticButton>}
        </div>
      </motion.div>
    </section>
  );
};

export default FinalCTA;
