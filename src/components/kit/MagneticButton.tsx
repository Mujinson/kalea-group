import { useRef, type ReactNode } from "react";
import { Link } from "@/lib/router-compat";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

const tones = {
  light: "bg-kalea-cream text-foreground hover:bg-kalea-tan",
  dark: "bg-foreground text-background hover:bg-foreground/90",
  ghost: "border border-kalea-cream/50 text-kalea-cream bg-foreground/20 backdrop-blur-sm hover:bg-foreground/40",
  outline: "border border-foreground/40 text-foreground hover:bg-foreground hover:text-background",
} as const;

interface Props { to: string; children: ReactNode; tone?: keyof typeof tones; className?: string }

/** Pill button that leans towards the pointer (mouse only; still on touch and with reduced motion). */
const MagneticButton = ({ to, children, tone = "light", className = "" }: Props) => {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });

  const move = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.3);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.3);
  };
  const reset = () => { x.set(0); y.set(0); };
  const cls = `inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-medium uppercase tracking-[0.16em] transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-kalea-tan ${tones[tone]} ${className}`;
  const external = /^(tel:|mailto:|https?:|#)/.test(to);

  return (
    <motion.span ref={ref} style={{ x, y }} onPointerMove={move} onPointerLeave={reset} className="inline-block p-2 -m-2">
      {external ? <a href={to} className={cls}>{children}</a> : <Link to={to} className={cls}>{children}</Link>}
    </motion.span>
  );
};

export default MagneticButton;
