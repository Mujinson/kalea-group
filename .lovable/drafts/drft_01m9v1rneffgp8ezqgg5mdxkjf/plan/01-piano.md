# Piano: Cantieri stile Bitrix24 + schedulatore + telefono

## A) Audit: dove si calcolano i numeri oggi
- **Usano già il calcolo unico** (ricavo pattuito IVA inclusa, materiali, giornate 260/350 € con GPS entro 3 km): Margini, Marginalità cantieri (aperta da due indirizzi diversi), Dashboard admin e riquadro economico della scheda cantiere.
- **Fanno conti propri, quindi i numeri non tornano**:
  - *Dashboard cantieri*: somma solo materiali e spese, e chiama questo totale "budget". Non conta la manodopera e non mostra il ricavo.
  - *Report cantieri*: ricalcola per conto suo manodopera e spese, quindi il costo totale può non coincidere con la scheda cantiere.
  - *Budget vs Consuntivo*: calcola il margine sul **fatturato** e non sul venduto pattuito, per questo l'utile è diverso da quello di Margini.
- **Profittabilità aziendale** (ripartizione costi e chiusure commessa): è il conto dell'azienda per periodo. Resta separata, ma prenderà il numero di ogni cantiere dalla fonte unica.
- **Proposta di unione**:
  - Marginalità, Budget e Report diventano tre schede di un'unica pagina "Economia cantieri".
  - Dashboard cantieri confluisce nella nuova lista Kanban.
  - I vecchi indirizzi rimandano alla pagina nuova, senza perdere nessuna funzione.

## G) Valori di riferimento: cosa c'è già
- 260 e 350 €/giornata sono scritti dentro il programma e non in un'impostazione modificabile.
- Le impostazioni trasferte contengono carburante, pasti (15 e 25 €) e hotel (80 €). Come partenza indicano **Alzano Lombardo**, non Desenzano.
- Mancano ovunque: posa 9 €/mq, telo 1,50 €/mq, 2 €/km oltre 50 km, coefficienti materiali 0,45 e Kronos 0,36.
- Aggiungerò una nuova riga di impostazioni, modificabile dal CRM, che raccoglie tutti questi valori. Nessun valore esistente viene cambiato.

## Da decidere tu
1. **Punto di partenza per i km**: Desenzano solo per il supplemento trasporto e Alzano Lombardo per le trasferte delle squadre, oppure Desenzano per tutto?
2. **Venduto**: la regola salvata oggi è "totale pattuito IVA inclusa". Nella card lo mostro così, con il netto accanto. Confermi?

## Fase 1: fonte unica dei numeri e card cantiere
- **Fonte unica**: nuova vista nel database con una riga per cantiere. Contiene venduto previsto e reale, materiali, manodopera, altre spese, utile, margine, fatturato, incassato e da incassare, calcolati con la regola di oggi.
- **Controllo di parità**: un test confronta la vista con il calcolo attuale su tutti i cantieri reali. Gli euro devono essere identici; se un cantiere risulta diverso mi fermo e te lo mostro.
- **Pagine collegate**: tutte le pagine dei numeri leggono la vista.
- **Card cantiere**:
  - in cima una striscia fissa con Venduto, Costi, Utile e Da incassare;
  - schede: Generale, Numeri (colonne Previsto e Reale), Costi e giornate, Materiali (catalogo e magazzino), Foto, Documenti e fatture.
- **Database**:
  - nuova vista e nuova tabella delle tariffe;
  - nuove colonne facoltative sul cantiere: tipologia, mq, responsabile e km.

## Fase 2: foto e documenti
- **Foto**: si segna se sono Prima, Durante o Dopo e si sceglie quella di copertina. Dal telefono si caricano più foto insieme, anche con la fotocamera.
- **Documenti**: ognuno ha una categoria (preventivo firmato, SAL, verbale di fine lavori, DDT, schede tecniche, contratti).
- **Archiviazione**: per foto, documenti e cantieri "Elimina" diventa "Archivia", con un filtro per rivedere gli archiviati.
- **Fatture**: le fatture cliente e fornitore del cantiere compaiono con il loro stato di incasso o pagamento.

## Fase 3: Kanban e automazioni
- **Nuova "fase" del cantiere**. Lo stato di oggi resta e si aggiorna da solo:
  - Programmato e Materiale ordinato → pianificato;
  - In corso e Sospeso → in corso;
  - Finito, Da fatturare e Chiuso → completato;
  - Annullato resta tale, visibile tramite filtro.
- **Viste**:
  - Kanban, con il totale € in cima a ogni colonna e card con foto di copertina;
  - Elenco;
  - Mappa.
- **Filtri**: Programmati, In corso, Finiti, Tutti.
- **Automazioni**: ognuna si accende e si spegne, e resta lo storico di quando è scattata.
  1. Preventivo accettato → nasce la card.
  2. Foto DOPO e verbale caricati → si può passare a Finito; altrimenti compare un avviso.
  3. Finito → attività "emetti fattura" nella lista Da fare.
  4. Tutte le fatture incassate → Chiuso.
- **Fatture**: il CRM le registra soltanto, non le emette.

## Fase 4: schedulatore squadre
- **Una sola vista**: righe con squadre e operai, blocchi cantiere cliccabili che aprono la card.
- **Tooltip** su ogni blocco: cliente, importo, fatturato e incassato.
- **Eventi**: Pioggia, Ferie, Malattia e Subappalto. Ferie e Malattia si collegano alle richieste di ferie già esistenti.
- **Costi**: ogni giornata pianificata entra nel cantiere come costo previsto (260 o 350 €). La timbratura reale la sostituisce.

## Fase 5: telefono
- **Lista cantieri**: card in verticale con nome, data, barra della fase toccabile, importo e cliente, più i pulsanti grandi Chiama, WhatsApp e Naviga.
- **Barra in basso**: Cantieri, Calendario, Foto, Attività, Menu.
- **Pulsante +**: scatti la foto, poi scegli il cantiere e la galleria.
- **Card cantiere**: schede scorrevoli, niente tabelle larghe, pulsanti grandi.
- **Cosa riuso dalle app esistenti**:
  - da Operaio: barra in basso, calendario e dettaglio cantiere;
  - da Commerciale: Chiama e WhatsApp delle schede lead;
  - Ibrido riceve la nuova lista cantieri.

## Dettagli tecnici
- **Migrazioni**: solo aggiunte. Nessuna modifica a leads, quotes, customers, sales e customer_invoices.
- **Vista `site_financials`**: security_invoker, accesso solo admin. Replica `computeSiteEconomics`; `siteEconomics.ts` diventa un lettore della vista e i test esistenti restano come controllo di parità.
- **Nuove colonne**:
  - `site_media.photo_phase`, `is_cover`, `archived_at`;
  - `site_attachments.category`, `archived_at`;
  - `construction_sites.phase`, `site_type`, `sqm`, `manager_id`, `archived_at`.
- **Nuove tabelle**: `site_rate_settings`, `site_automation_rules`, `site_automation_log`, `crew_schedule_events`.
- **Fase e stato**: un trigger tiene lo stato allineato alla fase. Le date restano gestite da `resolveSiteDates`.
- **File da toccare**:
  - `AdminCantiereDetail`, `AdminCantieri`, `AdminPlanner`, `Cronoprogramma`;
  - le pagine in `cantieri/*`, `AdminMargini`, `AdminOverview`;
  - `role-app/Operaio*`;
  - `src/lib/siteEconomics.ts`, `src/lib/planner.ts`.
- **Verifica**: ogni fase si prova nell'anteprima su computer e telefono prima di passare alla successiva.
