import { Link } from "react-router-dom";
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

const T = {
  decking: { it: "Collezioni decking per esterni", en: "Outdoor decking collections", de: "Terrassendielen für Außen", fr: "Collections de terrasses extérieures" },
  cladding: { it: "Collezioni cladding per esterni", en: "Outdoor cladding collections", de: "Fassadenverkleidungen für Außen", fr: "Collections de bardage extérieur" },
  eyebrow: { it: "Solo esterni", en: "Outdoor only", de: "Nur Außenbereich", fr: "Extérieur uniquement" },
  ask: { it: "Richiedi informazioni", en: "Request information", de: "Informationen anfragen", fr: "Demander des informations" },
};

const OutdoorWoodCollections = ({ kind }: { kind: "decking" | "cladding" }) => {
  const { language } = useTranslation();
  const l = (["it", "en", "de", "fr"].includes(language) ? language : "it") as Lang;
  const groups = kind === "decking" ? DECKING : CLADDING;
  return (
    <section className="relative z-[1] bg-background py-16 md:py-24 px-4 md:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto">
        <p className="text-xs uppercase tracking-widest text-foreground/50 mb-2">{T.eyebrow[l]}</p>
        <h2 className="text-2xl md:text-4xl font-heading font-semibold mb-10">{T[kind][l]}</h2>
        {groups.map((g) => (
          <div key={g.group} className="mb-12 last:mb-0">
            <h3 className="text-lg md:text-xl font-heading font-semibold mb-2 whitespace-nowrap">{g.group}</h3>
            {g.note && <p className="text-sm text-foreground/60 mb-5">{g.note[l]}</p>}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {g.items.map((p) => (
                <Link key={p.name} to={`/${language}/contatti`} className="group block overflow-hidden rounded-2xl bg-[#EFE4D2]">
                  <div className="aspect-square overflow-hidden">
                    <img src={p.img} alt={`${p.name} – ${kind}`} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <div className="p-4">
                    <p className="text-sm md:text-base font-medium truncate">{p.name}</p>
                    <p className="text-xs text-foreground/60 mt-1">{T.ask[l]} →</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default OutdoorWoodCollections;
