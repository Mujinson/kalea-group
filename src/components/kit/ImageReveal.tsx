import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";

interface Props {
  src: string;
  alt: string;
  className?: string;
  /** Zoom into the material: scale at entry and at exit (e.g. [1.6, 1.25] for a grain close-up). */
  zoom?: [number, number];
  position?: string;
  priority?: boolean;
}

/** Picture that opens from a mask and drifts slightly with the scroll. */
const ImageReveal = ({ src, alt, className = "", zoom = [1.18, 1.04], position = "center", priority }: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const mobile = useIsMobile();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], zoom);
  const y = useTransform(scrollYProgress, [0, 1], mobile ? ["-3%", "3%"] : ["-7%", "7%"]);

  return (
    <motion.div
      ref={ref}
      initial={reduce ? false : { clipPath: "inset(14% 10% 14% 10% round 28px)" }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0% round 0px)" }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      className={`relative overflow-hidden bg-foreground/5 ${className}`}
    >
      <motion.img
        src={src} alt={alt} loading={priority ? "eager" : "lazy"} decoding="async"
        style={reduce ? { objectPosition: position } : { scale, y, objectPosition: position }}
        className="absolute inset-0 h-full w-full object-cover will-change-transform"
      />
    </motion.div>
  );
};

export default ImageReveal;
