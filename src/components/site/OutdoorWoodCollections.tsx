import { Link } from "@/lib/router-compat";
import { useTranslation } from "@/i18n/useTranslation";
import i_decking_legno_6 from "@/assets/outdoor-wood/decking_legno_6.webp.asset.json";
import i_rv_01_x_treme from "@/assets/outdoor-wood/rv-01-x-treme.webp.asset.json";
import i_rv_02_elegance from "@/assets/outdoor-wood/rv-02-elegance.webp.asset.json";
import i_rv_03_n_durance_iroko from "@/assets/outdoor-wood/rv-03-n-durance-iroko.webp.asset.json";
import i_rv_04_n_durance_ipe from "@/assets/outdoor-wood/rv-04-n-durance-ipe.webp.asset.json";
import i_rv_05_n_durance_teak from "@/assets/outdoor-wood/rv-05-n-durance-teak.webp.asset.json";
import i_rv_06_rvl_pino_taeda_tt from "@/assets/outdoor-wood/rv-06-rvl-pino-taeda-tt.webp.asset.json";
import i_rv_08_rvl_garapa from "@/assets/outdoor-wood/rv-08-rvl-garapa.webp.asset.json";
import i_rv_09_rvl_massaranduba from "@/assets/outdoor-wood/rv-09-rvl-massaranduba.webp.asset.json";
import i_rv_10_rvl_itauba from "@/assets/outdoor-wood/rv-10-rvl-itauba.webp.asset.json";
import i_rv_11_rvl_ipe from "@/assets/outdoor-wood/rv-11-rvl-ipe.webp.asset.json";
import i_rv_13_rvl_teak_asia_ing from "@/assets/outdoor-wood/rv-13-rvl-teak-asia-ing.webp.asset.json";
import i_rv_14_rvl_teak_asia from "@/assets/outdoor-wood/rv-14-rvl-teak-asia.webp.asset.json";
import i_rv_15_rvl_teak_piantagione from "@/assets/outdoor-wood/rv-15-rvl-teak-piantagione.webp.asset.json";
import i_rv_16_rvl_pino_autoclavato from "@/assets/outdoor-wood/rv-16-rvl-pino-autoclavato.webp.asset.json";
import i_rv_17_quadrotte from "@/assets/outdoor-wood/rv-17-quadrotte.webp.asset.json";
import i_rv_exadeck_maple from "@/assets/outdoor-wood/rv-exadeck-maple.webp.asset.json";
import i_rv_exadeck_natural from "@/assets/outdoor-wood/rv-exadeck-natural.webp.asset.json";
import i_rv_exadeck_oak from "@/assets/outdoor-wood/rv-exadeck-oak.webp.asset.json";
import i_rv_exadeck_teca from "@/assets/outdoor-wood/rv-exadeck-teca.webp.asset.json";
import i_rv_cladding_01_x_treme from "@/assets/outdoor-wood/rv-cladding-01-x-treme.webp.asset.json";
import i_rv_cladding_02_elegance from "@/assets/outdoor-wood/rv-cladding-02-elegance.webp.asset.json";
import i_rv_cladding_03_rvl_frassino_tt from "@/assets/outdoor-wood/rv-cladding-03-rvl-frassino-tt.webp.asset.json";
import i_rv_cladding_04_abodo from "@/assets/outdoor-wood/rv-cladding-04-abodo.webp.asset.json";
import i_rv_cladding_05_pino_taeda_tt from "@/assets/outdoor-wood/rv-cladding-05-pino-taeda-tt.webp.asset.json";
import i_rv_cladding_06_rvl_pino_tt from "@/assets/outdoor-wood/rv-cladding-06-rvl-pino-tt.webp.asset.json";
import i_rv_cladding_07_rvl_ipe from "@/assets/outdoor-wood/rv-cladding-07-rvl-ipe.webp.asset.json";
import i_rv_cladding_08_rvl_garapa from "@/assets/outdoor-wood/rv-cladding-08-rvl-garapa.webp.asset.json";
import i_rv_cladding_09_rvl_massaranduba from "@/assets/outdoor-wood/rv-cladding-09-rvl-massaranduba.webp.asset.json";
import i_rv_cladding_10_rvl_teak_piantagione from "@/assets/outdoor-wood/rv-cladding-10-rvl-teak-piantagione.webp.asset.json";
import i_rv_cladding_11_rvl_pino_autoclavato from "@/assets/outdoor-wood/rv-cladding-11-rvl-pino-autoclavato.webp.asset.json";
import i_rv_cladding_12_rvl_okoume from "@/assets/outdoor-wood/rv-cladding-12-rvl-okoume.webp.asset.json";
import i_rv_cladding_13_rvl_western_red_cedar_fj from "@/assets/outdoor-wood/rv-cladding-13-rvl-western-red-cedar-fj.webp.asset.json";


type Lang = "it" | "en" | "de" | "fr";
type Note = { it: string; en: string; de: string; fr: string };
type Group = { group: string; note?: Note; items: { name: string; img: string }[] };

const EXADECK_NOTE: Note = {
  it: "Posa a secco su piedini regolabili, senza colla",
  en: "Dry installation on adjustable pedestals, no adhesive",
  de: "Trockenverlegung auf verstellbaren Stelzlagern, ohne Kleber",
  fr: "Pose sèche sur plots réglables, sans colle",
};

const DECKING: Group[] = [
  { group: "Bamboo Collection", items: [{ name: "X-treme®", img: i_rv_01_x_treme.url }, { name: "Elegance", img: i_rv_02_elegance.url }, { name: "N-durance® Iroko", img: i_rv_03_n_durance_iroko.url }, { name: "N-durance® Ipè", img: i_rv_04_n_durance_ipe.url }, { name: "N-durance® Teak", img: i_rv_05_n_durance_teak.url }] },
  { group: "ThermoWood Collection", items: [{ name: "Pino Taeda termotrattato", img: i_rv_06_rvl_pino_taeda_tt.url }, { name: "Pino termotrattato", img: i_decking_legno_6.url }] },
  { group: "Exotic Collection", items: [{ name: "Ipè", img: i_rv_11_rvl_ipe.url }, { name: "Garapa", img: i_rv_08_rvl_garapa.url }, { name: "Massaranduba", img: i_rv_09_rvl_massaranduba.url }, { name: "Itauba", img: i_rv_10_rvl_itauba.url }, { name: "Teak Asia ingegnerizzato", img: i_rv_13_rvl_teak_asia_ing.url }, { name: "Teak Asia", img: i_rv_14_rvl_teak_asia.url }, { name: "Teak piantagione", img: i_rv_15_rvl_teak_piantagione.url }] },
  { group: "Wood Collection", items: [{ name: "Pino autoclavato", img: i_rv_16_rvl_pino_autoclavato.url }, { name: "Quadrotte", img: i_rv_17_quadrotte.url }] },
  { group: "Exadeck® Collection", note: EXADECK_NOTE, items: [{ name: "Maple", img: i_rv_exadeck_maple.url }, { name: "Natural", img: i_rv_exadeck_natural.url }, { name: "Oak", img: i_rv_exadeck_oak.url }, { name: "Teca", img: i_rv_exadeck_teca.url }] },
];
const CLADDING: Group[] = [
  { group: "Bamboo Collection", items: [{ name: "X-treme®", img: i_rv_cladding_01_x_treme.url }, { name: "Elegance", img: i_rv_cladding_02_elegance.url }] },
  { group: "ThermoWood Collection", items: [{ name: "Frassino termotrattato", img: i_rv_cladding_03_rvl_frassino_tt.url }, { name: "Abodo®", img: i_rv_cladding_04_abodo.url }, { name: "Pino Taeda termotrattato", img: i_rv_cladding_05_pino_taeda_tt.url }, { name: "Pino termotrattato", img: i_rv_cladding_06_rvl_pino_tt.url }] },
  { group: "Exotic Collection", items: [{ name: "Ipè", img: i_rv_cladding_07_rvl_ipe.url }, { name: "Garapa", img: i_rv_cladding_08_rvl_garapa.url }, { name: "Massaranduba", img: i_rv_cladding_09_rvl_massaranduba.url }, { name: "Teak piantagione", img: i_rv_cladding_10_rvl_teak_piantagione.url }] },
  { group: "Wood Collection", items: [{ name: "Pino autoclavato", img: i_rv_cladding_11_rvl_pino_autoclavato.url }, { name: "Okoumè", img: i_rv_cladding_12_rvl_okoume.url }, { name: "Western Red Cedar", img: i_rv_cladding_13_rvl_western_red_cedar_fj.url }] },
];

/** Wood families per use, shared with the pages that count or list them. */
export const outdoorWoodGroups = { decking: DECKING, cladding: CLADDING };

const T = {
  decking: { it: "Collezioni decking per esterni", en: "Outdoor decking collections", de: "Terrassendielen für Außen", fr: "Collections de terrasses extérieures" },
  cladding: { it: "Collezioni cladding per esterni", en: "Outdoor cladding collections", de: "Fassadenverkleidungen für Außen", fr: "Collections de bardage extérieur" },
  eyebrow: { it: "Solo esterni", en: "Outdoor only", de: "Nur Außenbereich", fr: "Extérieur uniquement" },
  ask: { it: "Richiedi informazioni", en: "Request information", de: "Informationen anfragen", fr: "Demander des informations" },
};

/** Wood families set like a printed index: family on the left, its woods on the right. */
const OutdoorWoodCollections = ({ kind, id }: { kind: "decking" | "cladding"; id?: string }) => {
  const { language } = useTranslation();
  const l = (["it", "en", "de", "fr"].includes(language) ? language : "it") as Lang;
  const groups = outdoorWoodGroups[kind];
  return (
    <section id={id} className="relative z-[1] scroll-mt-20 bg-background px-6 py-20 md:px-12 md:py-32">
      <div className="mx-auto max-w-7xl">
        <p className="mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em] text-foreground/60 md:text-xs">
          <span aria-hidden className="h-px w-8 bg-kalea-tan" />{T.eyebrow[l]}
        </p>
        <h2 className="mb-12 max-w-3xl font-heading text-[clamp(2rem,5vw,4rem)] font-light leading-[1.05] md:mb-20">{T[kind][l]}</h2>
        {groups.map((g, gi) => (
          <div key={g.group} className="grid gap-6 border-t border-foreground/15 py-10 lg:grid-cols-[1fr_3fr] lg:gap-16 lg:py-14">
            <div>
              <p className="mb-3 text-xs tabular-nums text-foreground/50">{String(gi + 1).padStart(2, "0")} / {String(groups.length).padStart(2, "0")}</p>
              <h3 className="font-heading text-2xl font-light md:text-3xl">{g.group}</h3>
              {g.note && <p className="mt-3 max-w-xs text-sm font-light leading-relaxed text-foreground/70">{g.note[l]}</p>}
            </div>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
              {g.items.map((p) => (
                <li key={p.name}>
                  <Link to={`/${language}/contatti`} className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-kalea-tan">
                    <div className="aspect-square overflow-hidden rounded-2xl bg-kalea-tan/15">
                      <img src={p.img} alt={`${p.name} – ${kind}`} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105" />
                    </div>
                    <p className="mt-3 truncate font-heading text-base md:text-lg">{p.name}</p>
                    <p className="mt-0.5 text-xs text-foreground/60 transition-colors group-hover:text-foreground">{T.ask[l]} →</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
};

export default OutdoorWoodCollections;
