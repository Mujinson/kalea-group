# Cantiere automatico da preventivo vinto + costi reali di Luca

## Cosa ho verificato oggi
- Esiste già un automatismo che crea il cantiere quando il preventivo diventa "accettato", ma i preventivi vinti nel CRM hanno stato **"convertito"** (8 preventivi): l'automatismo quindi non scatta mai. Inoltre non copia l'importo del preventivo nel cantiere.
- Il calcolo economico del cantiere conta già le giornate entro 3 km (260 €/350 € su 8 ore + straordinari).
- Esistono già: formula viaggio (carburante, pedaggi, albergo, cena) per i preventivi, la funzione che calcola il percorso reale e la tabella dei costi giornalieri reali del cantiere (carburante, pedaggi, pasti, albergo).

## Passi (uno alla volta, ognuno reversibile)

1. **Cantiere automatico al preventivo vinto**
   - Scatta quando il preventivo passa a "convertito" (oltre agli stati già previsti).
   - Il cantiere riceve indirizzo, cliente, date e **importo netto pattuito del preventivo** (nuovo campo "Valore contratto", separato dal "Prezzo netto cantiere").
   - Se il cantiere esiste già per quel preventivo, lo collega senza duplicarlo.
   - Per gli 8 preventivi già vinti: elenco quali non hanno cantiere e li creo solo dopo tua conferma.

2. **Giornate di Luca nel cantiere giusto**
   - Ogni timbratura entro 3 km da un cantiere nato da preventivo viene attribuita a quel cantiere (ore, giornata, straordinari come oggi).
   - Il caso "vicino ma non entrato" resta gestito con la spunta manuale già esistente.

3. **Viaggio: benzina e Telepass**
   - Partenza da Alzano Lombardo (o dal punto della prima timbratura), arrivo al cantiere: calcolo km e pedaggi reali con il percorso stradale, andata e ritorno.
   - Carburante con i valori già impostati (consumo e prezzo/litro); pedaggi dal percorso o 0,10 €/km se il percorso non è disponibile.
   - Contato una volta per trasferta, non ogni giorno, se Luca dorme fuori.

4. **Notte fuori: +100 €**
   - Se tra due giornate consecutive nello stesso cantiere non c'è un ritorno verso casa (l'ultima timbratura del giorno resta lontana da casa), si aggiungono 100 € per albergo e cena.
   - Correggibile a mano dalla scheda cantiere (spunta "dormito fuori sì/no").

5. **Scheda cantiere e dashboard**
   - Ricavo: fatturato reale; se non c'è ancora fattura, mostra anche il valore del contratto come riferimento.
   - Costi: materiali + manodopera + viaggio + notti + spese sostenute → utile / perdita / pari, con le previste separate come oggi.

6. **Verifica** con test su 3 casi: giornata in giornata (solo viaggio), trasferta di 3 giorni con 2 notti, timbratura vicino ma non ammessa.

## Dettagli tecnici
- Passo 1: aggiornare la funzione `create_site_from_accepted_quote` (stato `converted`), nuova colonna `construction_sites.contract_amount` valorizzata dal netto del preventivo; nessuna modifica a righe esistenti senza conferma.
- Passi 2–4: estendere `src/lib/siteEconomics.ts` (motore unico) con costo viaggio e notti, riusando le formule di `src/lib/crewCosts.ts` e le impostazioni di `crew_cost_settings`; km/pedaggi dalla funzione `route-cost`, salvati in cache sul cantiere per non richiamarla ogni volta.
- Correzione manuale notti in `site_attendance_overrides` (nuovo campo).
- UI: `SiteEconomics.tsx`, `AdminOverview.tsx`, `CantieriMarginalita`, `AdminMargini`.
- Non toccati: PDF, campagne email, Telegram, form pubblici.

## Da confermare
- I 100 € a notte sostituiscono albergo 80 € + cena 25 € attuali? (proposta: sì, 100 € fissi per persona a notte)
