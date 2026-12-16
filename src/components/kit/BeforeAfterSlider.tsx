import { useState } from "react";
import { useTranslation } from "@/i18n/useTranslation";
import { kitCopy } from "./kitCopy";

interface Props { before: string; after: string; beforeAlt: string; afterAlt: string; className?: string }

/** Before/after comparison driven by a real range input, so it works with touch, mouse and keyboard. */
const BeforeAfterSlider = ({ before, after, beforeAlt, afterAlt, className = "" }: Props) => {
  const [pos, setPos] = useState(50);
  const { language } = useTranslation();
  const k = kitCopy(language);

  return (
    <div className={`relative aspect-[4/3] w-full select-none overflow-hidden rounded-[28px] bg-foreground/5 md:aspect-[16/9] ${className}`}>
      <img src={after} alt={afterAlt} loading="lazy" decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
      <img src={before} alt={beforeAlt} loading="lazy" decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} />
      <span className="absolute left-4 top-4 rounded-full bg-foreground/70 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-kalea-cream">{k.before}</span>
      <span className="absolute right-4 top-4 rounded-full bg-foreground/70 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-kalea-cream">{k.after}</span>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-kalea-cream" style={{ left: `${pos}%` }}>
        <span className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-kalea-cream text-foreground shadow-lg">‹ ›</span>
      </div>
      <input
        type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))}
        aria-label={k.compare}
        className="kit-range absolute inset-0 h-full w-full cursor-ew-resize opacity-0 focus-visible:opacity-100"
        style={{ touchAction: "pan-y" }}
      />
    </div>
  );
};

export default BeforeAfterSlider;
