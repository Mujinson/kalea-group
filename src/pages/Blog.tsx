import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import { ImageReveal, FinalCTA } from "@/components/kit";
import { blogPosts } from "@/data/blogPosts";

const fmt = (d: string) => new Date(d).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });

const Blog = () => {
  const [first, ...rest] = blogPosts;
  return (
    <div className="bg-background">
      <SEOHead
        title="Blog Kalēa® — Guide su pavimenti SPC, parquet, laminati ed esterni"
        description="Guide pratiche per scegliere e posare il pavimento giusto: SPC, parquet prefinito, laminato, vinilico, pavimenti per esterni e levigatura parquet."
        canonicalPath="/it/blog"
        italianOnly
      />
      <header className="mx-auto max-w-7xl px-6 pb-14 pt-36 md:px-12 md:pb-20 md:pt-44">
        <p className="mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-foreground/60 md:text-xs">
          <span aria-hidden className="h-px w-8 bg-kalea-tan" />Blog
        </p>
        <h1 className="font-heading text-[clamp(2.75rem,9vw,7rem)] font-light leading-[0.98] tracking-tight text-foreground">Guide ai pavimenti</h1>
        <p className="mt-8 max-w-2xl text-base font-light leading-relaxed text-foreground/75 md:text-xl">
          Ogni articolo parte da un problema reale e ti spiega come risolverlo, con i consigli dei nostri posatori.
        </p>
      </header>

      {first && (
        <section className="mx-auto max-w-7xl px-6 md:px-12">
          <Link to={`/it/blog/${first.slug}`} className="group grid items-center gap-8 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-kalea-tan lg:grid-cols-[3fr_2fr] lg:gap-16">
            <ImageReveal src={first.cover} alt={first.title} priority className="aspect-[16/10] w-full rounded-[28px]" />
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-foreground/60">{fmt(first.date)} · {first.readMin} min</p>
              <h2 className="mt-4 font-heading text-[clamp(1.75rem,3.6vw,3rem)] font-light leading-[1.08] text-foreground">{first.title}</h2>
              <p className="mt-5 text-base font-light leading-relaxed text-foreground/75">{first.problem}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-foreground underline-offset-4 group-hover:underline">Leggi la guida<ArrowUpRight size={14} aria-hidden /></span>
            </div>
          </Link>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-6 py-20 md:px-12 md:py-28">
        <ul>
          {rest.map((p, i) => (
            <li key={p.slug} className="border-t border-foreground/15 last:border-b">
              <Link to={`/it/blog/${p.slug}`} className="group grid grid-cols-[auto_1fr] items-center gap-5 py-7 focus-visible:outline focus-visible:outline-2 focus-visible:outline-kalea-tan md:grid-cols-[auto_180px_1fr_auto] md:gap-10">
                <span aria-hidden className="text-sm tabular-nums text-foreground/50">{String(i + 2).padStart(2, "0")}</span>
                <div className="hidden aspect-[4/3] overflow-hidden rounded-2xl md:block">
                  <img src={p.cover} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-[1400ms] group-hover:scale-105 motion-reduce:transform-none" />
                </div>
                <div>
                  <h2 className="font-heading text-xl font-light leading-snug text-foreground md:text-3xl">{p.title}</h2>
                  <p className="mt-2 line-clamp-2 max-w-2xl text-sm font-light text-foreground/70">{p.problem}</p>
                  <p className="mt-3 text-[11px] uppercase tracking-[0.18em] text-foreground/55">{fmt(p.date)} · {p.readMin} min</p>
                </div>
                <ArrowUpRight size={20} aria-hidden className="hidden text-foreground/50 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 md:block" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <FinalCTA title="Hai un dubbio sul tuo pavimento?" text="Raccontaci il problema: ti risponde chi posa davvero."
        primary={{ text: "Scrivici", link: "/it/contatti" }} secondary={{ text: "Sopralluogo gratuito", link: "/it/sopralluogo-gratuito" }} />
    </div>
  );
};

export default Blog;
