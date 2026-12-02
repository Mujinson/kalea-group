# Homepage narrativa "La casa sul Garda" — dal grezzo al finito

## Obiettivo
Una nuova sezione scroll nella homepage (`/it`, `/en`, `/de`, `/fr`): la stessa villa sul Lago di Garda passa dal grezzo al finito mentre l'utente scorre. Ogni passaggio mostra una lavorazione Kalēa®. Le tre foto di riferimento allegate restano solo riferimento di stile: non entrano nella pagina senza conferma.

## Dove si collega nella homepage attuale
Ordine attuale in `src/pages/Home.tsx`: HomeHero → Manifesto Chi Siamo → Servizi → Partner → Posatori Certificati → Metodo Kalēa → Descrizione → Indoor/Outdoor.

Proposta: inserire la nuova sezione **subito dopo l'hero e il manifesto, al posto della sezione Servizi**, che diventa il racconto stesso (ogni fase rimanda alla pagina del servizio/collezione). In alternativa, meno invasiva: inserirla dopo il Manifesto senza togliere nulla. L'hero attuale resta com'è.

## Fasi proposte (7 passaggi)
1. **Il grezzo** — villa chiusa: massetto a vista, pareti grezze, terrazza in cemento. Testo: "Ogni casa parte da qui".
2. **Preparazione e sottofondi** — controllo umidità, livellamento, materassini (Kalēa base). Link: Kaleabase / servizi posa.
3. **Pavimentazioni interne** — posa Hypermatt / parquet con Välinge 5G; il soggiorno si "riempie" di legno caldo. Link: Indoor, Hypermatt.
4. **Rivestimenti e bagni** — pareti e bagno con ceramiche della selezione esclusiva Kalēa e Biowall. Link: Ceramiche, Biowall.
5. **Esterno — struttura del decking** — sulla terrazza in cemento compaiono magatelli e supporti sopraelevati (come si costruisce). Link: Sopraelevati.
6. **Esterno — posa decking e facciata a doghe** — doghe Externo posate su terrazza e bordo piscina, rivestimento in legno della facciata. Link: Externo, Outdoor.
7. **Il finito** — villa al tramonto sul lago, arredata. CTA compatta: "Richiedi un sopralluogo" / preventivo online.

Ogni fase: numero, titolo breve, 2 righe di testo, 3 dati tecnici (es. tempi, mq/giorno, materiale) e link alla pagina relativa. Testi in IT, EN, DE, FR.

## Struttura dello scroll
- Desktop: immagine grande a tutta larghezza con testo della fase a lato; scorrendo, l'immagine della fase successiva sfuma sopra la precedente (dissolvenza guidata dallo scroll) e si aggiorna una piccola barra di avanzamento "1/7 … 7/7".
- Mobile: una fase per schermata, immagine sopra e testo sotto, con dissolvenza più leggera; nessun effetto pesante.
- Rispetto delle regole del sito: layout in flusso normale, **niente elementi "attaccati" durante lo scroll né livelli sovrapposti fissi** (regola esistente del progetto). Per questo ogni fase occupa il suo blocco alto quanto lo schermo e la transizione avviene dentro il blocco, non bloccando la pagina. Se vuoi l'effetto "immagine ferma che cambia", serve una tua eccezione esplicita a quella regola.
- Utenti con "riduci movimento": immagini in semplice sequenza, senza animazioni.

## Immagini: sequenza di foto o video
Raccomandazione: **sequenza di 7 foto fisse della stessa inquadratura**, una per fase, con dissolvenza tra l'una e l'altra.
- Pro: leggera (ogni foto WebP < 200 KB come da regola), nitida, indicizzabile, funziona bene su telefono.
- Video legato allo scroll: effetto più spettacolare ma pesante (diversi MB), scattoso su iPhone e difficile da mantenere. Da valutare solo come extra per la fase esterna (es. clip breve di posa decking che parte quando entra nello schermo, senza audio).

Vincolo importante: le regole del sito chiedono **solo foto reali, niente immagini generate con l'IA**. Una vera "stessa villa dal grezzo al finito" richiede quindi una di queste strade, da scegliere tu:
- A. Servizio fotografico reale su un vostro cantiere sul Garda, stessa inquadratura fissa (cavalletto) a ogni fase: la soluzione più autentica.
- B. Foto reali di cantieri Kalēa diversi, accettando che la casa non sia identica tra le fasi.
- C. Render/immagini generate ispirate alle foto di riferimento: richiede una tua eccezione esplicita alla regola "niente IA".
Finché le immagini mancano, si può costruire la sezione con le foto reali già presenti nel sito, senza usare le tre di riferimento.

## Dettagli tecnici
- Nuovo componente `src/components/home/VillaJourney.tsx` con dati delle fasi in `src/data/villaJourneySteps.ts` (immagine, titolo/testi per lingua, link).
- Avanzamento calcolato con IntersectionObserver per fase + opacità su `scroll` limitata con requestAnimationFrame; nessun `position: sticky/fixed`, nessuno z-index di sovrapposizione.
- Immagini locali in `src/assets/villa-journey/` WebP, `srcset` mobile/desktop, `loading="lazy"` tranne la prima.
- Traduzioni in `src/i18n/translations.ts`; SEO invariata (resta lo schema Service della homepage).
- Inserimento in `src/pages/Home.tsx` nella posizione scelta; nessuna modifica a CRM, preventivi, form pubblici o pubblicazione.

## Decisioni che servono da te
1. Fonte immagini: A, B o C.
2. Posizione: sostituisce Servizi oppure si aggiunge dopo il Manifesto.
3. Effetto "immagine ferma" (eccezione alla regola) sì/no.
4. Le 7 fasi vanno bene o vuoi accorparne/aggiungerne?
