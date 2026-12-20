import { useRef, type ReactNode } from "react";
import { Link } from "@/lib/router-compat";
import { ArrowLeft } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import AnimatedTitle from "@/components/AnimatedTitle";
import { useHitobaScroll } from "@/hooks/useHitobaScroll";
import { useTranslation } from "@/i18n/useTranslation";
import MagneticButton from "./MagneticButton";
import { kitCopy } from "./kitCopy";

interface Cta { text: string; link: string }
interface Props {
  title: string;
  eyebrow?: string | undefined;
  subtitle?: string | undefined;
  image: string;
  imageAlt?: string | undefined;
  imagePosition?: string | undefined;
  /** Optional muted looping video; the image is its poster and the mobile fallback. */
  video?: string | undefined;
  primary?: Cta | undefined;
  secondary?: Cta | undefined;
  back?: Cta | undefined;
  /** Extra content under the subtitle (e.g. usage badges). */
  children?: ReactNode | undefined;
  /** Id of the section the scroll indicator leads to. */
  nextId?: string | undefined;
  /** "long" keeps titles of more than one short word inside a phone screen; "sentence" is for a full phrase. */
  titleSize?: "display" | "long" | "sentence" | undefined;
}

/** Immersive first screen: full-bleed media that scales into a rounded card while the page scrolls. */
const PageHero = ({ title, eyebrow, subtitle, image, imageAlt = "", imagePosition = "center", video, primary, secondary, back, children, nextId, titleSize = "display" }: Props) => {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { language } = useTranslation();
  const k = kitCopy(language);
  const { scale, borderRadius, imageY, contentOpacity, contentY, isMobile } = useHitobaScroll(ref, {
    scaleRange: [1, 0.9], borderRadiusRange: [0, 28], parallaxRange: ["0%", "12%"], contentYRange: [0, -70],
    simplifiedOnMobile: true, scrollDeadZone: 0.05,
  });
  const still = !!reduce;

  return (
    <section ref={ref} className="relative h-[100svh] min-h-[560px] w-full bg-background">
      <motion.div {...(still ? {} : { style: { scale, borderRadius } })} className="absolute inset-0 origin-bottom overflow-hidden bg-foreground">
        {video && !isMobile && !still ? (
          <video src={video} poster={image} autoPlay muted loop playsInline preload="metadata" aria-hidden className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: imagePosition }} />
        ) : (
          <motion.img
            src={image} alt={imageAlt} {...{ fetchpriority: "high" }} decoding="async"
            style={still ? { objectPosition: imagePosition } : { y: imageY, objectPosition: imagePosition }}
            className="absolute inset-0 h-[112%] w-full object-cover will-change-transform"
          />
        )}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/50 to-foreground/45 md:via-foreground/25 md:to-foreground/35" />
        {/* Desktop copy sits bottom-left: darken that side so the title reads on bright photographs. */}
        <div aria-hidden className="absolute inset-0 hidden bg-gradient-to-r from-foreground/60 via-foreground/15 to-transparent md:block" />

        <motion.div {...(still ? {} : { style: { opacity: contentOpacity, y: contentY } })} className="relative z-10 mx-auto flex h-full max-w-7xl flex-col px-6 pb-16 pt-28 md:px-12 md:pb-20">
          {back && (
            <Link to={back.link} className="inline-flex w-fit items-center gap-2 text-sm text-kalea-cream/90 hover:text-kalea-tan focus-visible:outline focus-visible:outline-2 focus-visible:outline-kalea-tan">
              <ArrowLeft size={16} aria-hidden /> {back.text}
            </Link>
          )}
          <div className={`my-auto text-center ${titleSize === "sentence" ? "max-w-4xl" : "max-w-3xl"} md:mb-0 md:mt-auto md:text-left`}>
            {eyebrow && (
              <p className="mb-4 flex items-center justify-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-kalea-tan md:justify-start md:text-xs">
                <span aria-hidden className="h-px w-8 bg-kalea-tan" />{eyebrow}
              </p>
            )}
            <AnimatedTitle text={title} as="h1" className={`font-heading font-light leading-[0.95] tracking-tight text-kalea-tan ${titleSize === "sentence" ? "text-[clamp(2rem,6vw,4.5rem)] leading-[1.05]" : titleSize === "long" ? "text-[clamp(2.5rem,11vw,7rem)]" : "text-[clamp(3.5rem,17vw,8rem)]"}`} />
            {subtitle && (
              <motion.p initial={still ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 1 }} className="mx-auto mt-6 max-w-xl text-base font-light leading-relaxed text-kalea-cream/85 md:mx-0 md:text-xl">
                {subtitle}
              </motion.p>
            )}
            {children && <div className="mt-6 flex justify-center md:justify-start">{children}</div>}
            {(primary || secondary) && (
              <motion.div initial={still ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 1.2 }} className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center md:justify-start">
                {primary && <MagneticButton to={primary.link} tone="light">{primary.text}</MagneticButton>}
                {secondary && <MagneticButton to={secondary.link} tone="ghost">{secondary.text}</MagneticButton>}
              </motion.div>
            )}
          </div>
        </motion.div>

        {nextId && (
          <a href={`#${nextId}`} className="absolute bottom-5 right-6 z-10 hidden items-center gap-3 text-[11px] uppercase tracking-[0.28em] text-kalea-cream/80 hover:text-kalea-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-kalea-tan md:right-12 md:flex">
            {k.scroll}
            <span aria-hidden className="relative block h-10 w-px overflow-hidden bg-kalea-cream/30">
              <span className="kit-scroll-line absolute inset-x-0 top-0 h-1/2 bg-kalea-tan" />
            </span>
          </a>
        )}
      </motion.div>
    </section>
  );
};

export default PageHero;
