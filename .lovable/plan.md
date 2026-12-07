# Sito Kalēa: focus su parquet, cladding, decking e servizi

## Obiettivo
Il sito parla solo di quello che Kalēa fa davvero: parquet, cladding (interno ed esterno), decking, servizi sul parquet (lamatura, levigatura, verniciatura/oliatura, rigenerazione, fornitura e posa) e Kalēa Elements (tappetino Kalēa Vapor Line e prodotti per pulizia e manutenzione del parquet). Si tolgono ceramiche, BIOMAG FLOOR® e tutto ciò che non rientra in queste linee.

## Nuova homepage
```text
Hero
Manifesto (breve)
"Cosa facciamo" – 6 card chiare, cliccabili per intero
  [Parquet] [Cladding interno] [Cladding esterno]
  [Decking] [Servizi parquet] [Kalēa Elements]
Villa Journey (scroll video, resta)
Realizzazioni / Posatori certificati
CTA preventivo (compatta)
```
Ogni card ha una foto reale, un titolo su una riga, una frase e porta alla pagina dedicata. Spariscono dalla home la sezione Indoor/Outdoor con le categorie lusso e i blocchi che citano prodotti eliminati.

## Menu
- Parquet · Cladding · Decking · Servizi · Kalēa Elements · Realizzazioni · Contatti
- Tolti dal menu: Ceramiche interni/esterni, BIOMAG FLOOR®, le altre voci della risposta alla domanda aperta.

## Pagine
- Restano: Parquet, Externo (decking), le 3 pagine servizi, Realizzazioni, Chi siamo, Contatti, Preventivo, Visualizzatore, Area tecnica, blog sul parquet.
- Nuove: Cladding (interno + esterno, nella stessa pagina con due sezioni) e Kalēa Elements (Vapor Line + linea pulizia/manutenzione, in arrivo, con richiesta informazioni e senza prezzi finché non ci sono).
- Eliminate dal sito: Ceramiche interni/esterni, BIOMAG FLOOR®. I vecchi indirizzi rimandano alla pagina più vicina (ceramiche → home, biomag → parquet), così Google e i link già condivisi non finiscono su una pagina vuota.

## Cosa NON tocco
CRM, preventivi e PDF, catalogo interno, campagne email, Telegram, form contatti. I prodotti ceramici/biomag nel catalogo CRM restano (servono ai preventivi vecchi).

## Dettagli tecnici
- `src/App.tsx`: rimozione rotte ceramiche/biomag in IT/EN/DE/FR, sostituite da `<Navigate replace>`; nuove rotte `/:lang/cladding` e `/:lang/kalea-elements`.
- `src/components/Navbar.tsx` e footer: nuova struttura voci.
- `src/pages/Home.tsx`: nuovo componente `src/components/home/ServiceCards.tsx` al posto di `IndoorOutdoorSection` e sezioni collegate.
- Nuove pagine `src/pages/Cladding.tsx`, `src/pages/KaleaElements.tsx`, testi in IT/EN/DE/FR.
- Sitemap, SEO/hreflang e schema aggiornati; pagine e dati ceramiche/biomag non più importati (file lasciati o rimossi dopo verifica che il CRM non li usi).
- Aggiornare la memoria di progetto: ceramiche e BIOMAG non più offerti; Kalēa Elements = Vapor Line + detergenti.

## Da fornire
Foto reali per cladding interno/esterno e per Kalēa Elements (Vapor Line e detergenti): finché mancano uso foto reali già presenti o lascio la card senza prodotto fotografato.
