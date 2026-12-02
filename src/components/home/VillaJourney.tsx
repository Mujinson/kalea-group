import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import {
  VILLA_JOURNEY_COPY,
  VILLA_JOURNEY_STEPS,
  VILLA_SCROLL_FRAME_COUNT,
  getVillaScrollFrameUrl,
  type FloorplanZone,
} from "@/data/villaJourneySteps";

const BrandText = ({ text }: { text: string }) => {
  const parts = text.split("Kalēa®");
  if (parts.length === 1) return <>{text}</>;
  return (
    <>
      {parts.map((part, i) => (
        <span key={i}>
          {part}
          {i < parts.length - 1 && <span className="whitespace-nowrap">Kalēa®</span>}
        </span>
      ))}
    </>
  );
};

const VillaFloorplanHud = ({ zone, caption }: { zone: FloorplanZone; caption: string }) => {
  const isActive = (z: FloorplanZone[]) => z.includes(zone);
  const activeStroke = "#D4B996";
  const mutedStroke = "rgba(247, 241, 231, 0.28)";
  const activeFill = "rgba(212, 185, 150, 0.22)";

  return (
    <div className="hidden lg:flex flex-col items-end gap-1.5 select-none pointer-events-none">
      <svg viewBox="0 0 180 96" className="w-40 h-[86px]" fill="none" aria-hidden="true">
        <rect
          x="18"
          y="10"
          width="144"
          height="34"
          stroke={isActive(["shell", "interior", "complete"]) ? activeStroke : mutedStroke}
          strokeWidth={isActive(["shell", "interior", "complete"]) ? 1.4 : 0.9}
          fill={isActive(["interior", "complete"]) ? activeFill : "transparent"}
        />
        <line x1="66" y1="10" x2="66" y2="44" stroke={mutedStroke} strokeWidth="0.8" />
        <line x1="118" y1="10" x2="118" y2="44" stroke={mutedStroke} strokeWidth="0.8" />
        <line
          x1="18"
          y1="44"
          x2="162"
          y2="44"
          stroke={isActive(["decking", "complete"]) ? activeStroke : mutedStroke}
          strokeWidth={isActive(["decking", "complete"]) ? 2.4 : 1}
        />
        <rect
          x="10"
          y="44"
          width="160"
          height="22"
          stroke={isActive(["substructure", "decking", "complete"]) ? activeStroke : mutedStroke}
          strokeWidth={isActive(["substructure", "decking", "complete"]) ? 1.4 : 0.9}
          fill={isActive(["substructure", "decking", "complete"]) ? activeFill : "transparent"}
        />
        <rect
          x="36"
          y="66"
          width="108"
          height="22"
          stroke={isActive(["substructure", "pool", "complete"]) ? activeStroke : mutedStroke}
          strokeWidth={isActive(["substructure", "pool", "complete"]) ? 1.4 : 0.9}
          fill={isActive(["pool", "complete"]) ? "rgba(120, 195, 200, 0.24)" : "transparent"}
        />
      </svg>
      <span className="text-[10px] tracking-[0.22em] uppercase text-kalea-cream/55">
        {caption}
      </span>
    </div>
  );
};

const VillaJourney = () => {
  const { language } = useTranslation();
  const copy = VILLA_JOURNEY_COPY[language] ?? VILLA_JOURNEY_COPY.it;

  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>(
    Array.from({ length: VILLA_SCROLL_FRAME_COUNT }, () => null)
  );
  const drawnFrameRef = useRef<number>(-1);
  const targetProgressRef = useRef<number>(0);
  const smoothProgressRef = useRef<number>(0);

  const [progress, setProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [firstFrameReady, setFirstFrameReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const drawCoverFrame = useCallback((frameIdx: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const frames = framesRef.current;
    let img = frames[frameIdx] ?? null;
    if (!img || !img.complete || img.naturalWidth === 0) {
      for (let delta = 1; delta < VILLA_SCROLL_FRAME_COUNT; delta++) {
        const prev = frames[frameIdx - delta];
        if (prev && prev.complete && prev.naturalWidth > 0) {
          img = prev;
          break;
        }
        const next = frames[frameIdx + delta];
        if (next && next.complete && next.naturalWidth > 0) {
          img = next;
          break;
        }
      }
    }
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cw = canvas.width;
    const ch = canvas.height;
    if (cw === 0 || ch === 0) return;

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = cw / ch;
    let drawW = cw;
    let drawH = ch;
    let offsetX = 0;
    let offsetY = 0;

    if (canvasRatio > imgRatio) {
      drawH = cw / imgRatio;
      offsetY = (ch - drawH) / 2;
    } else {
      drawW = ch * imgRatio;
      offsetX = (cw - drawW) / 2;
    }

    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    drawnFrameRef.current = frameIdx;
  }, []);

  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        drawnFrameRef.current = -1;
        const currentIdx = Math.round(
          smoothProgressRef.current * (VILLA_SCROLL_FRAME_COUNT - 1)
        );
        drawCoverFrame(currentIdx);
      }
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });
    return () => window.removeEventListener("resize", resize);
  }, [drawCoverFrame]);

  useEffect(() => {
    let cancelled = false;

    const loadFrame = (idx: number): Promise<void> =>
      new Promise((resolve) => {
        if (cancelled) return resolve();
        const existing = framesRef.current[idx];
        if (existing && existing.complete && existing.naturalWidth > 0) return resolve();

        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          if (cancelled) return resolve();
          framesRef.current[idx] = img;
          if (idx === 0) {
            setFirstFrameReady(true);
            if (drawnFrameRef.current === -1) drawCoverFrame(0);
          } else {
            const wanted = Math.round(
              smoothProgressRef.current * (VILLA_SCROLL_FRAME_COUNT - 1)
            );
            if (Math.abs(wanted - idx) <= 2) drawCoverFrame(wanted);
          }
          resolve();
        };
        img.onerror = () => resolve();
        img.src = getVillaScrollFrameUrl(idx);
      });

    const preloadAll = async () => {
      const priority: number[] = [0, VILLA_SCROLL_FRAME_COUNT - 1];
      for (let i = 6; i < VILLA_SCROLL_FRAME_COUNT - 1; i += 6) priority.push(i);
      await Promise.all(priority.map(loadFrame));
      if (cancelled) return;

      const prioritySet = new Set(priority);
      const rest: number[] = [];
      for (let i = 0; i < VILLA_SCROLL_FRAME_COUNT; i++) {
        if (!prioritySet.has(i)) rest.push(i);
      }
      for (let i = 0; i < rest.length; i += 8) {
        if (cancelled) return;
        await Promise.all(rest.slice(i, i + 8).map(loadFrame));
      }
    };

    preloadAll();
    return () => {
      cancelled = true;
    };
  }, [drawCoverFrame]);

  useEffect(() => {
    let rafId = 0;

    const computeTarget = () => {
      const section = sectionRef.current;
      if (!section) return 0;
      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      return Math.max(0, Math.min(1, -rect.top / scrollable));
    };

    const tick = () => {
      rafId = 0;
      const target = targetProgressRef.current;
      const curr = smoothProgressRef.current;
      const next = reducedMotion
        ? target
        : Math.abs(target - curr) < 0.0008
          ? target
          : curr + (target - curr) * 0.16;

      smoothProgressRef.current = next;

      const frameIdx = Math.round(next * (VILLA_SCROLL_FRAME_COUNT - 1));
      if (frameIdx !== drawnFrameRef.current) {
        drawCoverFrame(frameIdx);
      }

      const nextPct = Math.round(next * 100);
      setProgress((prev) => (prev === nextPct ? prev : nextPct));

      const stageIdx = VILLA_JOURNEY_STEPS.findIndex(
        (step) => next >= step.start && next < step.end
      );
      const resolvedIdx = stageIdx === -1 ? VILLA_JOURNEY_STEPS.length - 1 : stageIdx;
      setActiveIndex((prev) => (prev === resolvedIdx ? prev : resolvedIdx));

      if (!reducedMotion && Math.abs(target - next) >= 0.0008) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      targetProgressRef.current = computeTarget();
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    targetProgressRef.current = computeTarget();
    smoothProgressRef.current = targetProgressRef.current;
    tick();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [drawCoverFrame, reducedMotion]);

  const scrollToStep = (index: number) => {
    const section = sectionRef.current;
    const step = VILLA_JOURNEY_STEPS[index];
    if (!section || !step) return;
    const sectionTop = section.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: sectionTop + step.anchor * scrollable,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  const activeStep = VILLA_JOURNEY_STEPS[activeIndex] ?? VILLA_JOURNEY_STEPS[0];
  const activeLocale = activeStep.locales[language] ?? activeStep.locales.it;
  const totalSteps = VILLA_JOURNEY_STEPS.length;

  return (
    <section
      id="la-casa-sul-garda"
      ref={sectionRef}
      aria-label={copy.ariaSectionLabel}
      className="relative h-[440vh] md:h-[520vh] bg-[#12100E]"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <img
          src={getVillaScrollFrameUrl(0)}
          alt={activeLocale.title}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
            firstFrameReady ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        />

        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full block"
          aria-hidden="true"
        />

        <div
          className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#12100E]/75 via-[#12100E]/25 to-transparent"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#12100E]/85 via-transparent to-[#12100E]/30"
          aria-hidden="true"
        />

        <div className="relative z-10 h-full max-w-7xl mx-auto px-5 md:px-10 pt-24 pb-20 sm:pb-16 lg:pb-10 flex flex-col justify-between">
          <div className="my-auto max-w-lg">
            <div className="flex items-center gap-3 mb-3 md:mb-4">
              <span className="h-px w-8 bg-kalea-tan" />
              <span className="text-[11px] md:text-xs tracking-[0.26em] uppercase text-kalea-tan font-medium">
                {activeStep.number} — {activeLocale.shortLabel}
              </span>
            </div>

            <h2
              key={activeStep.id}
              className="font-heading text-3xl sm:text-5xl md:text-6xl font-light text-kalea-cream leading-[1.06] mb-4 drop-shadow-sm transition-opacity duration-300"
            >
              {activeLocale.title}
            </h2>

            <p className="text-sm sm:text-base md:text-lg text-kalea-cream/85 leading-relaxed mb-6 max-w-md">
              <BrandText text={activeLocale.description} />
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                to={`/${language}${activeStep.routePath}`}
                className={
                  activeStep.isFinal
                    ? "inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-kalea-tan text-[#12100E] text-sm font-medium hover:bg-kalea-cream transition-colors"
                    : "inline-flex items-center gap-1.5 text-sm font-medium text-kalea-cream border-b border-kalea-tan/70 pb-1 hover:border-kalea-cream transition-colors"
                }
              >
                {activeLocale.ctaLabel}
                <ArrowUpRight className="w-4 h-4" />
              </Link>

              {activeStep.isFinal && (
                <Link
                  to={`/${language}/contatti`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-kalea-cream/85 border-b border-kalea-cream/40 pb-1 hover:text-kalea-cream hover:border-kalea-cream transition-colors"
                >
                  {copy.secondaryCta}
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>

          <div className="w-full">
            <div
              className={`flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-kalea-cream/75 mb-4 transition-opacity duration-300 ${
                progress <= 4 ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            >
              <ArrowDown className="w-3.5 h-3.5 text-kalea-tan animate-bounce" />
              <span>{copy.scrollHint}</span>
            </div>

            <div className="flex items-end justify-between gap-6 border-t border-kalea-cream/15 pt-4">
              <div className="flex items-end gap-5 sm:gap-8 shrink-0">
                <div>
                  <p className="text-[10px] tracking-[0.2em] uppercase text-kalea-cream/55 mb-0.5">
                    {copy.phaseLabel}
                  </p>
                  <p className="font-heading text-base sm:text-lg text-kalea-cream tabular-nums">
                    {activeStep.number}
                    <span className="text-kalea-cream/45">
                      /{String(totalSteps).padStart(2, "0")}
                    </span>
                  </p>
                </div>

                <div>
                  <p className="text-[10px] tracking-[0.2em] uppercase text-kalea-cream/55 mb-0.5">
                    {copy.progressLabel}
                  </p>
                  <p className="font-heading text-base sm:text-lg text-kalea-tan tabular-nums">
                    {progress}%
                  </p>
                </div>

                <div className="hidden sm:block">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-kalea-cream/55 mb-0.5">
                    {copy.stageLabel}
                  </p>
                  <p className="text-sm font-medium text-kalea-cream">
                    {activeLocale.shortLabel}
                  </p>
                </div>
              </div>

              <div className="flex-1 max-w-md">
                <div className="relative h-0.5 bg-kalea-cream/20 mb-2.5 overflow-hidden">
                  <div
                    className="h-full bg-kalea-tan"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between gap-1">
                  {VILLA_JOURNEY_STEPS.map((step, idx) => {
                    const isCurrent = idx === activeIndex;
                    const isDone = idx < activeIndex;
                    const loc = step.locales[language] ?? step.locales.it;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => scrollToStep(idx)}
                        aria-label={`${step.number} ${loc.shortLabel}`}
                        className={`group flex flex-col items-center gap-1 py-1 px-1 text-left transition-colors ${
                          isCurrent
                            ? "text-kalea-tan"
                            : isDone
                              ? "text-kalea-cream/75 hover:text-kalea-cream"
                              : "text-kalea-cream/45 hover:text-kalea-cream/80"
                        }`}
                      >
                        <span
                          className={`block h-1.5 w-1.5 rounded-full transition-transform ${
                            isCurrent
                              ? "bg-kalea-tan scale-125"
                              : isDone
                                ? "bg-kalea-cream/75"
                                : "bg-kalea-cream/35"
                          }`}
                        />
                        <span className="text-[10px] tracking-[0.14em] uppercase hidden md:inline truncate max-w-[78px]">
                          {step.number}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <VillaFloorplanHud zone={activeStep.zone} caption={copy.planCaption} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default VillaJourney;