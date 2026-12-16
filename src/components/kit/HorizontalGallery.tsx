import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { kitCopy } from "./kitCopy";

interface Props { children: ReactNode; label: string; className?: string }

/**
 * Horizontal strip: swipe on touch, drag with the mouse, arrows and keyboard scroll.
 * Uses the browser's own horizontal scrolling, so vertical page scroll is never trapped.
 */
const HorizontalGallery = ({ children, label, className = "" }: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef({ down: false, moved: false, x: 0, left: 0 });
  const [progress, setProgress] = useState(0);
  const [grabbing, setGrabbing] = useState(false);
  const { language } = useTranslation();
  const k = kitCopy(language);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sync = () => setProgress(el.scrollWidth > el.clientWidth ? el.scrollLeft / (el.scrollWidth - el.clientWidth) : 0);
    sync();
    el.addEventListener("scroll", sync, { passive: true });
    return () => el.removeEventListener("scroll", sync);
  }, []);

  const step = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    drag.current = { down: true, moved: false, x: e.clientX, left: ref.current.scrollLeft };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.down || !ref.current) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 6 && !d.moved) { d.moved = true; setGrabbing(true); }
    if (d.moved) ref.current.scrollLeft = d.left - dx;
  };
  const onUp = () => { drag.current.down = false; setGrabbing(false); };
  // A drag must not open the card under the pointer.
  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false; }
  };

  return (
    <div className={className}>
      <div
        ref={ref} role="region" aria-label={label} tabIndex={0}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp} onClickCapture={onClickCapture}
        onDragStart={(e) => e.preventDefault()}
        className={`kit-no-scrollbar flex gap-4 overflow-x-auto overscroll-x-contain px-6 pb-2 md:gap-6 md:px-12 focus-visible:outline focus-visible:outline-2 focus-visible:outline-kalea-tan ${grabbing ? "cursor-grabbing select-none" : "cursor-grab snap-x snap-mandatory md:snap-none"}`}
      >
        {children}
        <span aria-hidden className="w-px shrink-0" />
      </div>
      <div className="mx-auto mt-8 flex max-w-7xl items-center gap-6 px-6 md:px-12">
        <div className="relative h-px flex-1">
          <div aria-hidden className="absolute inset-0 bg-current opacity-20" />
          <div aria-hidden className="absolute inset-y-[-0.5px] left-0 h-[2px] bg-kalea-tan" style={{ width: `${Math.max(8, progress * 100)}%` }} />
        </div>
        <p className="hidden text-[11px] uppercase tracking-[0.24em] opacity-60 md:block">{k.drag}</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => step(-1)} aria-label={k.previous} className="grid h-11 w-11 place-items-center rounded-full border border-current opacity-60 transition hover:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-kalea-tan"><ArrowLeft size={16} aria-hidden /></button>
          <button type="button" onClick={() => step(1)} aria-label={k.next} className="grid h-11 w-11 place-items-center rounded-full border border-current opacity-60 transition hover:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-kalea-tan"><ArrowRight size={16} aria-hidden /></button>
        </div>
      </div>
    </div>
  );
};

export default HorizontalGallery;
