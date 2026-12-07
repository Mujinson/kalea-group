# Sito Kalēa: focus su parquet, cladding, decking e servizi

## Obiettivo

Il sito parla solo di quello che Kalēa fa davvero: parquet, cladding (interno ed esterno), decking, servizi sul parquet (lamatura, levigatura, verniciatura/oliatura, rigenerazione, fornitura e posa) e Kalēa Elements (tappetino Kalēa Vapor Line e prodotti per pulizia e manutenzione del parquet). Si tolgono ceramiche, BIOMAG FLOOR® e tutto ciò che non rientra in queste linee.

## Nuova homepage

```text
Hero
Manifesto (breve)
"Cosa facciamo" – 6 card chiare, cliccabili per intero,
ognuna con badge "Interno" / "Esterno"
  [Parquet]  [Cladding]  [Decking]
  [Pavimenti sopraelevati]  [Servizi parquet]  [Kalēa Elements]
Villa Journey (scroll video, resta)
Realizzazioni / Posatori certificati
CTA preventivo (compatta)
```

Ogni card ha una foto reale, un titolo su una riga, una frase e porta alla pagina dedicata. Spariscono dalla home la sezione Indoor/Outdoor con le categorie lusso e i blocchi che citano prodotti eliminati.

## Menu

- Parquet · Cladding · Decking · Sopraelevati · Servizi · Kalēa Elements · Realizzazioni · Contatti
- Niente più divisione Indoor / Outdoor: il menu è per prodotto, e ogni pagina dice dove si usa.
- Tolti dal menu: Ceramiche, BIOMAG FLOOR®, Hypermatt, SPC, Indoor, Outdoor.

## Interno / esterno su ogni pagina

In cima a ogni pagina prodotto una riga "Dove si usa" con badge Interno, Esterno o entrambi, e se serve una sezione per ciascun uso:

- Parquet: interno.
- Cladding: interno ed esterno, due sezioni nella stessa pagina.
- Decking (Externo + Outdoor Selection): esterno.
- Pavimenti sopraelevati: esterno (terrazze) e interno dove previsto.
- Servizi: interno.
- Kalēa Elements: interno.

## Pagine

- Parquet: i laminati tecnici diventano una sezione secondaria in fondo alla pagina.
- Decking: pagina Externo con dentro anche la Outdoor Selection.
- Pavimenti sopraelevati: pagina propria (esiste già) con card in home.
- Restano: le 3 pagine servizi, Realizzazioni, Chi siamo, Contatti, Preventivo, Visualizzatore, Area tecnica, blog sul parquet.
- Nuove: Cladding (interno + esterno, nella stessa pagina con due sezioni) e Kalēa Elements (Vapor Line + linea pulizia/manutenzione, in arrivo, con richiesta informazioni e senza prezzi finché non ci sono).
- Eliminate dal sito: Ceramiche interni/esterni, BIOMAG FLOOR®, Hypermatt (XL, Spina, 55), SPC, Indoor, Outdoor. I vecchi indirizzi rimandano alla pagina più vicina (ceramiche → home, biomag/hypermatt/SPC → parquet, laminati → sezione laminati del parquet, indoor → home, outdoor → decking), così Google e i link già condivisi non finiscono su una pagina vuota.

## Cosa NON tocco

CRM, preventivi e PDF, catalogo interno, campagne email, Telegram, form contatti. I prodotti ceramici/biomag nel catalogo CRM restano (servono ai preventivi vecchi).

## Dettagli tecnici

- `src/App.tsx`: rimozione rotte ceramiche/biomag/hypermatt/spc/indoor/outdoor in IT/EN/DE/FR, sostituite da `<Navigate replace>`; nuove rotte `/:lang/cladding` e `/:lang/kalea-elements`.
- `src/components/Navbar.tsx` e footer: nuova struttura voci.
- `src/pages/Home.tsx`: nuovo componente `src/components/home/ServiceCards.tsx` al posto di `IndoorOutdoorSection` e sezioni collegate; componente condiviso `UsageBadges` (Interno/Esterno) usato su ogni pagina prodotto.
- Nuove pagine `src/pages/Cladding.tsx`, `src/pages/KaleaElements.tsx`, testi in IT/EN/DE/FR.
- Sitemap, SEO/hreflang e schema aggiornati; pagine e dati ceramiche/biomag non più importati (file lasciati o rimossi dopo verifica che il CRM non li usi).
- Aggiornare la memoria di progetto: ceramiche, BIOMAG, Hypermatt e SPC non più offerti; niente divisione Indoor/Outdoor; Kalēa Elements = Vapor Line + detergenti.

## Da fornire

Foto reali per cladding interno/esterno e per Kalēa Elements (Vapor Line e detergenti): finché mancano uso foto reali già presenti o lascio la card senza prodotto fotografato.

## Da confermare

Hypermatt e SPC: non li hai citati, nel piano li elimino. Dimmelo se uno dei due va tenuto. Eliminali ma la homepage deve rimanere con los tesso stile e le altre sezioni non vanno modificate , nemmeno quelle in cima .

&nbsp;