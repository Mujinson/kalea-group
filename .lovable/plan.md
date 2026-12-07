# Export timbrature: PDF arrotondato come l'Excel commercialista + scheda cantieri

## Cosa cambia
1. **PDF arrotondato come l'Excel commercialista**: orari di ogni fase arrotondati alla mezz'ora e ore totali / cantiere / viaggio ricalcolate sugli orari arrotondati, esattamente come nel file per il commercialista. Così le ore da inserire in EdilConnect sono identiche nei due file. Totali in fondo sommati sulle ore arrotondate.
2. **Indirizzo del cantiere in ogni riga del PDF** (e anche nell'Excel commercialista): nome cantiere + indirizzo, CAP, città della giornata timbrata.
3. **Secondo foglio "Cantieri"** (seconda pagina nel PDF, secondo foglio nell'Excel commercialista), una riga per cantiere del periodo:
   - Cantiere (es. Aosta, codice KAL-…)
   - Ha lavorato dal … al … (prima e ultima giornata timbrata nel periodo), con elenco posatori e ore arrotondate
   - Cliente (ragione sociale) e Partita IVA
   - Indirizzo del cantiere
   - Lavorazione: descrizione presa dal preventivo collegato (es. "Fornitura e posa di pavimento sopraelevato")
   Se un dato manca (es. P.IVA non inserita) compare "—", niente inventato.

## Dettagli tecnici
- `src/lib/timbratureExport.ts`: estrarre la costruzione delle righe arrotondate (`computeDayTimes(entries, true)`) in una funzione condivisa usata sia dall'Excel sia da un nuovo `downloadTimbraturePDF`; aggiunta funzione `buildSiteSummary` (date min/max, ore per cantiere) con test in `timbratureExport.test.ts`.
- `AdminTimbrature.tsx`: caricare i cantieri delle giornate (`construction_sites`: project_name, address, postal_code, city, customer_id, quote_id) con cliente (`customers.company_name`, `vat_number`) e descrizione dal preventivo; il pulsante PDF usa la nuova funzione. Il cantiere di una giornata è quello delle timbrature (site_id).
- Nessuna modifica al database.

## Da confermare
- La "descrizione del preventivo": uso la descrizione/oggetto generale del preventivo; se manca, il nome della prima voce.
- Il PDF diventa sempre arrotondato (non resta una versione con orari esatti).
