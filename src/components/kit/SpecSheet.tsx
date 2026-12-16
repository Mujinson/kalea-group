import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

export interface SpecRow { label: string; values: string[]; to?: ReactNode }
interface Props { title?: string; eyebrow?: string; columns?: [string, string]; rows: SpecRow[]; note?: string; id?: string; children?: ReactNode }

/** Technical sheet set like a printed data page: hairlines, generous spacing, no cards. */
const SpecSheet = ({ title, eyebrow, columns, rows, note, id, children }: Props) => {
  const reduce = useReducedMotion();
  return (
    <section id={id} className="scroll-mt-20 bg-background px-6 py-20 text-foreground md:px-12 md:py-32">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_2fr] lg:gap-20">
        <div>
          {eyebrow && (
            <p className="mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-foreground/60 md:text-xs">
              <span aria-hidden className="h-px w-8 bg-kalea-tan" />{eyebrow}
            </p>
          )}
          {title && <h2 className="font-heading text-[clamp(2rem,4.2vw,3.5rem)] font-light leading-[1.05]">{title}</h2>}
          {note && <p className="mt-6 max-w-sm text-sm font-light leading-relaxed text-foreground/70">{note}</p>}
          {children && <div className="mt-8">{children}</div>}
        </div>
        <table className="w-full border-collapse text-left">
          {columns && (
            <thead>
              <tr className="text-[11px] uppercase tracking-[0.24em] text-foreground/55">
                <th scope="col" className="pb-4 pr-4 font-medium">{columns[0]}</th>
                <th scope="col" className="pb-4 font-medium">{columns[1]}</th>
              </tr>
            </thead>
          )}
          <tbody>
            {rows.map((r, i) => (
              <motion.tr
                key={r.label}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: 0.5, delay: Math.min(i, 6) * 0.04 }}
                className="border-t border-foreground/15 align-top last:border-b"
              >
                <th scope="row" className="w-2/5 py-5 pr-4 font-heading text-lg font-normal md:text-2xl">{r.to ?? r.label}</th>
                <td className="py-5 text-sm font-light leading-relaxed text-foreground/80 md:text-base">
                  {r.values.map((v) => <span key={v} className="block">{v}</span>)}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default SpecSheet;
