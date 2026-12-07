import { useTranslation } from "@/i18n/useTranslation";

type Lang = "it" | "en" | "de" | "fr";
type Group = { name: string; desc: Record<Lang, string>; items: string[] };

const DECKING: Group[] = [
  { name: "Bamboo Collection", desc: { it: "Bambù ingegnerizzato ad alta densità, stabile e durevole.", en: "High-density engineered bamboo, stable and durable.", de: "Hochverdichteter technischer Bambus, stabil und langlebig.", fr: "Bambou ingénierisé haute densité, stable et durable." }, items: ["X-treme®", "Elegance", "N-durance® Iroko", "N-durance® Ipè", "N-durance® Teak"] },
  { name: "ThermoWood Collection", desc: { it: "Legni termotrattati per maggiore stabilità all'esterno.", en: "Thermally treated woods for greater outdoor stability.", de: "Thermisch behandelte Hölzer für mehr Stabilität im Freien.", fr: "Bois thermotraités pour plus de stabilité en extérieur." }, items: ["Pino Taeda termotrattato", "Pino termotrattato"] },
  { name: "Exotic Collection", desc: { it: "Legni tropicali selezionati, disponibili FSC® o PEFC su richiesta.", en: "Selected tropical woods, FSC® or PEFC on request.", de: "Ausgewählte Tropenhölzer, FSC® oder PEFC auf Anfrage.", fr: "Bois tropicaux sélectionnés, FSC® ou PEFC sur demande." }, items: ["Ipè", "Garapa", "Massaranduba", "Itauba", "Tatajuba", "Teak Asia", "Teak piantagione"] },
  { name: "WPC Collection", desc: { it: "Composito fibra-resina: zero manutenzione, resistente a macchie e UV.", en: "Fibre-resin composite: no maintenance, stain and UV resistant.", de: "Faser-Harz-Verbund: wartungsfrei, flecken- und UV-beständig.", fr: "Composite fibre-résine : sans entretien, résistant aux taches et UV." }, items: ["Essence", "Prestige"] },
];

const CLADDING: Group[] = [
  { name: "Bamboo Collection", desc: DECKING[0].desc, items: ["X-treme®", "Elegance"] },
  { name: "ThermoWood Collection", desc: DECKING[1].desc, items: ["Frassino termotrattato", "Pino Taeda termotrattato", "Pino termotrattato"] },
  { name: "Exotic Collection", desc: DECKING[2].desc, items: ["Ipè", "Garapa", "Massaranduba", "Teak piantagione"] },
  { name: "Wood Collection", desc: { it: "Essenze versatili per facciate, sottotetti e brise-soleil.", en: "Versatile woods for façades, soffits and sun screens.", de: "Vielseitige Hölzer für Fassaden, Untersichten und Sonnenschutz.", fr: "Essences polyvalentes pour façades, sous-faces et brise-soleil." }, items: ["Pino autoclavato", "Okoumè", "Western Red Cedar"] },
  { name: "WPC Collection", desc: DECKING[3].desc, items: ["Essence Lamella"] },
];

const T = {
  decking: { it: "Collezioni decking in legno", en: "Wood decking collections", de: "Holz-Terrassendielen Kollektionen", fr: "Collections de terrasses en bois" },
  cladding: { it: "Collezioni cladding per esterni", en: "Outdoor cladding collections", de: "Fassadenverkleidungen für Außen", fr: "Collections de bardage extérieur" },
  eyebrow: { it: "Solo esterni", en: "Outdoor only", de: "Nur Außenbereich", fr: "Extérieur uniquement" },
};

const OutdoorWoodCollections = ({ kind }: { kind: "decking" | "cladding" }) => {
  const { language } = useTranslation();
  const l = (["it", "en", "de", "fr"].includes(language) ? language : "it") as Lang;
  const groups = kind === "decking" ? DECKING : CLADDING;
  return (
    <section className="relative z-[1] bg-background py-16 md:py-24 px-4 md:px-8 lg:px-12">
      <div className="max-w-6xl mx-auto">
        <p className="text-xs uppercase tracking-widest text-foreground/50 mb-2">{T.eyebrow[l]}</p>
        <h2 className="text-2xl md:text-4xl font-heading font-semibold mb-10">{T[kind][l]}</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g) => (
            <div key={g.name} className="rounded-3xl bg-[#EFE4D2] p-6 md:p-7">
              <h3 className="text-lg md:text-xl font-heading font-semibold mb-2 whitespace-nowrap">{g.name}</h3>
              <p className="text-sm text-foreground/70 font-light mb-4">{g.desc[l]}</p>
              <ul className="flex flex-wrap gap-2">
                {g.items.map((i) => (
                  <li key={i} className="rounded-full border border-foreground/20 px-3 py-1 text-xs">{i}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OutdoorWoodCollections;
