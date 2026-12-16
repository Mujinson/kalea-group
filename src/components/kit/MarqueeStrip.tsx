interface Props { items: string[]; tone?: "light" | "dark"; seconds?: number }

/** Slow running line of words; it stands still when the visitor prefers reduced motion. */
const MarqueeStrip = ({ items, tone = "light", seconds = 50 }: Props) => {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((t) => (
        <li key={t} className="flex items-center whitespace-nowrap font-heading text-[clamp(2rem,6vw,5rem)] font-light">
          <span className="px-6 md:px-10">{t}</span><span aria-hidden className="h-2 w-2 rounded-full bg-kalea-tan" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className={`overflow-hidden py-10 md:py-16 ${tone === "dark" ? "bg-foreground text-kalea-cream" : "bg-background text-foreground"}`}>
      <div className="kit-marquee flex w-max" style={{ animationDuration: `${seconds}s` }}>{row(false)}{row(true)}</div>
    </div>
  );
};

export default MarqueeStrip;
