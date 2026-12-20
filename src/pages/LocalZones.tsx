import { Link } from "@/lib/router-compat";
import SEOHead from "@/components/SEOHead";
import { FinalCTA } from "@/components/kit";
import { localCities, localProducts, localSlug } from "@/data/localPages";

const LocalZones = () => (
  <div className="bg-background">
    <SEOHead
      title="Zone servite — Lavoriamo in tutta Italia, soprattutto in Lombardia | Kalēa®"
      description="Lavoriamo dappertutto, ma soprattutto in Lombardia: fornitura e posa di pavimenti SPC, parquet, laminati, MgO ed esterni a Bergamo, Milano, Como, Desenzano del Garda, sul Lago di Garda, a Brescia e in tutta Italia."
      canonicalPath="/it/zone"
      italianOnly
    />
    <header className="mx-auto max-w-7xl px-6 pb-14 pt-36 md:px-12 md:pb-20 md:pt-44">
      <p className="mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-foreground/60 md:text-xs">
        <span aria-hidden className="h-px w-8 bg-kalea-tan" />Dove lavoriamo
      </p>
      <h1 className="font-heading text-[clamp(2.75rem,9vw,7rem)] font-light leading-[0.98] tracking-tight text-foreground">Zone servite</h1>
      <p className="mt-8 max-w-2xl text-base font-light leading-relaxed text-foreground/75 md:text-xl">
        Lavoriamo dappertutto, ma soprattutto in Lombardia. Dalla sede di Desenzano del Garda seguiamo fornitura e posa su tutto il Lago di Garda, a Bergamo, Milano, Como, Brescia e Verona — e accettiamo cantieri in tutta Italia.
      </p>
      <p className="mt-4 max-w-2xl text-sm font-light leading-relaxed text-foreground/60">
        Le zone qui sotto sono quelle dove lavoriamo più spesso; per progetti altrove in Italia chiamaci o scrivici su WhatsApp: valutiamo ogni richiesta.
      </p>
    </header>

    <section className="mx-auto max-w-7xl px-6 pb-24 md:px-12 md:pb-36">
      {localCities.map((c, i) => (
        <div key={c.slug} className="grid gap-4 border-t border-foreground/15 py-8 last:border-b md:grid-cols-[auto_1fr_2fr] md:gap-10 md:py-10">
          <span aria-hidden className="text-sm tabular-nums text-foreground/50">{String(i + 1).padStart(2, "0")}</span>
          <h2 className="font-heading text-3xl font-light text-foreground md:text-5xl">{c.name}</h2>
          <ul className="flex flex-wrap gap-2 md:justify-end">
            {localProducts.map((p) => (
              <li key={p.slug}>
                <Link to={`/it/zone/${localSlug(p, c)}`} className="inline-flex min-h-[40px] items-center rounded-full border border-foreground/25 px-4 text-sm font-light text-foreground transition-colors hover:border-foreground hover:bg-foreground hover:text-background focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kalea-tan">
                  {p.keyword}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>

    <FinalCTA title="Il tuo cantiere è altrove?" text="Valutiamo ogni richiesta, in tutta Italia."
      primary={{ text: "Chiamaci ora", link: "tel:+393520351738" }} secondary={{ text: "Scrivici", link: "/it/contatti" }} />
  </div>
);

export default LocalZones;
