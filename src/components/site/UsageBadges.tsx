import { Home, Sun } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";

const L = {
  it: { where: "Dove si usa", in: "Interno", out: "Esterno" },
  en: { where: "Where to use it", in: "Indoor", out: "Outdoor" },
  de: { where: "Einsatzbereich", in: "Innen", out: "Außen" },
  fr: { where: "Où l'utiliser", in: "Intérieur", out: "Extérieur" },
} as const;

export const usageLabels = (lang: string) => L[(lang as keyof typeof L)] ?? L.it;

/** "Interno / Esterno" badges: every product page states where it can be used. */
export default function UsageBadges({ indoor, outdoor, tone = "light", showLabel = true }: { indoor?: boolean | undefined; outdoor?: boolean | undefined; tone?: "light" | "dark" | undefined; showLabel?: boolean | undefined }) {
  const { language } = useTranslation();
  const l = usageLabels(language);
  const chip = tone === "dark"
    ? "bg-white/20 backdrop-blur-sm text-white border border-white/30"
    : "bg-kalea-tan/15 text-foreground border border-kalea-tan/40";
  return (
    <div className="flex flex-wrap items-center gap-2">
      {showLabel && <span className={`text-xs uppercase tracking-widest ${tone === "dark" ? "text-white/80" : "text-foreground/60"}`}>{l.where}</span>}
      {indoor && <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] md:text-xs font-medium ${chip}`}><Home size={12} />{l.in}</span>}
      {outdoor && <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] md:text-xs font-medium ${chip}`}><Sun size={12} />{l.out}</span>}
    </div>
  );
}
