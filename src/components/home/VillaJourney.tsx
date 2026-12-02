import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { VILLA_JOURNEY_COPY, VILLA_JOURNEY_STEPS } from "@/data/villaJourneySteps";

/**
 * Renders "Kalēa®" with a non-breaking trademark symbol.
 */
const BrandText = ({ text }: { text: string }) => {
  const parts = text.split("Kalēa®");
  if (parts.length === 1) return <>{text}</>;
  return (
    <>
      {parts.map((part, i) => (
        <span key={i}>
          {part}
          {i < parts.length - 1 && (
            <span className="whitespace-nowrap">Kalēa®</span>
          )}
        </span>
      ))}
    </>
  );
};

const VillaJourney = () => {
  const { language } = useTranslation();
  const copy = VILLA_JOURNEY_COPY[language] ?? VILLA_JOURNEY_COPY.it;
  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [opacities, setOpacities] = useState<number[]>(() =>
    VILLA_JOURNEY_STEPS.map(() => 1)
  );
  const stepRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Track active stage via IntersectionObserver (normal document flow, no sticky/fixed)
  useEffect(() => {
    const nodes = stepRefs.current.filter((n): n is HTMLElement => n !== null);
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let bestIdx = -1;
        let bestRatio = 0;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > bestRatio) {
            const idx = Number((entry.target as HTMLElement).dataset.stepIndex);
            if (!Number.isNaN(idx)) {
              bestRatio = entry.intersectionRatio;
              bestIdx = idx;
            }
          }
        }
        if (bestIdx !== -1) setActiveIndex(bestIdx);
      },
      { threshold: [0.25, 0.5, 0.75], rootMargin: "-10% 0px -10% 0px" }
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  // Gentle scroll-driven fade per stage throttled with requestAnimationFrame
  useEffect(() => {
    if (reducedMotion) {
      setOpacities(VILLA_JOURNEY_STEPS.map(() => 1));
      return;
    }

    let rafId = 0;
    const updateOpacity = () => {
      rafId = 0;
      const vh = window.innerHeight || 800;
      const next = stepRefs.current.map((el) => {
        if (!el) return 1;
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const dist = Math.abs(center - vh / 2);
        const normalized = Math.max(0, Math.min(1, 1 - dist / (vh * 0.95)));
        return Number((0.68 + normalized * 0.32).toFixed(3));
      });
      setOpacities(next);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateOpacity);
    };

    updateOpacity();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reducedMotion]);

  const scrollToStep = (index: number) => {
    stepRefs.current[index]?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  const totalSteps = VILLA_JOURNEY_STEPS.length;
  const progressPct = ((activeIndex + 1) / totalSteps) * 100;

  return (
    <section id="la-casa-sul-garda" className="relative bg-background py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-10 md:mb-14">
          <p className="text-xs md:text-sm tracking-[0.28em] uppercase text-foreground/55 font-medium mb-3">
            {copy.eyebrow}
          </p>
          <h2 className="font-heading text-3xl md:text-5xl font-light text-foreground leading-tight mb-4">
            {copy.heading}
          </h2>
          <p className="text-base md:text-lg text-foreground/75 leading-relaxed">
            <BrandText text={copy.subheading} />
          </p>
        </div>

        {/* Inline Step Navigator & Progress Bar (normal flow) */}
        <div className="mb-12 md:mb-16">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-foreground/60 mb-3">
            <span>
              {copy.stepPrefix} {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(totalSteps).padStart(2, "0")}
            </span>
            <span className="truncate max-w-[65%] text-right font-medium text-foreground">
              {VILLA_JOURNEY_STEPS[activeIndex]?.locales[language]?.title ?? ""}
            </span>
          </div>
          <div className="w-full h-1 bg-kalea-tan/30 rounded-full overflow-hidden mb-4">
            <div
              className="h-full bg-kalea-brown transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {VILLA_JOURNEY_STEPS.map((step, idx) => {
              const isCurrent = idx === activeIndex;
              const loc = step.locales[language] ?? step.locales.it;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => scrollToStep(idx)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                    isCurrent
                      ? "bg-kalea-brown text-kalea-cream border-kalea-brown"
                      : "bg-background text-foreground/70 border-kalea-tan/50 hover:border-kalea-brown/60 hover:text-foreground"
                  }`}
                >
                  {step.number} · {loc.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Seven Normal-Flow Narrative Stages */}
        <div className="space-y-16 md:space-y-24">
          {VILLA_JOURNEY_STEPS.map((step, idx) => {
            const loc = step.locales[language] ?? step.locales.it;
            const isReversed = idx % 2 === 1;
            const stageOpacity = reducedMotion ? 1 : (opacities[idx] ?? 1);

            return (
              <article
                key={step.id}
                ref={(el) => {
                  stepRefs.current[idx] = el;
                }}
                data-step-index={idx}
                style={{ opacity: stageOpacity }}
                className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center transition-opacity duration-200"
              >
                {/* Visual */}
                <div className={`lg:col-span-7 ${isReversed ? "lg:order-2" : "lg:order-1"}`}>
                  <Link
                    to={`/${language}${step.routePath}`}
                    className="group block overflow-hidden rounded-lg border border-kalea-tan/30"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-muted">
                      <img
                        src={step.image}
                        alt={loc.alt}
                        loading={idx === 0 ? "eager" : "lazy"}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    </div>
                  </Link>
                </div>

                {/* Narrative & Technical Specs */}
                <div className={`lg:col-span-5 ${isReversed ? "lg:order-1" : "lg:order-2"}`}>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="font-heading text-sm tracking-[0.22em] text-kalea-tan font-semibold">
                      {step.number} / {String(totalSteps).padStart(2, "0")}
                    </span>
                    <span className="h-px flex-1 bg-kalea-tan/40" />
                  </div>

                  <h3 className="font-heading text-2xl md:text-3xl lg:text-4xl font-light text-foreground mb-4 leading-tight">
                    {loc.title}
                  </h3>

                  <p className="text-base text-foreground/75 leading-relaxed mb-6">
                    <BrandText text={loc.description} />
                  </p>

                  {/* 3 Technical Data Points */}
                  <dl className="grid grid-cols-3 gap-3 py-4 mb-6 border-y border-kalea-tan/35">
                    {loc.specs.map((spec) => (
                      <div key={spec.label}>
                        <dt className="text-[11px] uppercase tracking-[0.14em] text-foreground/55 mb-1">
                          {spec.label}
                        </dt>
                        <dd className="text-sm font-medium text-foreground leading-snug">
                          <BrandText text={spec.value} />
                        </dd>
                      </div>
                    ))}
                  </dl>

                  {/* Action Links */}
                  <div className="flex flex-wrap items-center gap-4">
                    <Link
                      to={`/${language}${step.routePath}`}
                      className={
                        step.isFinal
                          ? "inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-kalea-brown text-kalea-cream text-sm font-medium hover:bg-kalea-brown/90 transition-colors"
                          : "inline-flex items-center gap-1.5 text-sm font-medium text-foreground border-b border-kalea-brown/50 pb-1 hover:border-kalea-brown transition-colors"
                      }
                    >
                      {loc.ctaLabel}
                      <ArrowUpRight className="w-4 h-4" />
                    </Link>

                    {step.isFinal && (
                      <Link
                        to={`/${language}/contatti`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground/80 border-b border-kalea-tan pb-1 hover:text-foreground hover:border-kalea-brown transition-colors"
                      >
                        {copy.secondaryCta}
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default VillaJourney;