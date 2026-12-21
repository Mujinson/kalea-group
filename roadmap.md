# Roadmap CRM

## App per telefono (Kalēa Suite)
- [x] Progetto passato alla nuova struttura richiesta per l'app
- [x] App per telefono creata nel progetto: colori Kalēa, schermata di apertura, componenti per accesso e GPS installati
- [x] Accesso con le credenziali Kalēa e riconoscimento del ruolo: operai e ibridi vedono la parte operaio, la direzione il CRM; provato in anteprima con utente di prova
- [x] Operaio sul telefono: Oggi con timbrature e posizione al momento della timbratura, pausa minima 15 minuti, ore del mese, cantieri assegnati con navigazione, profilo; provate in anteprima timbrature, blocco pausa e rifiuto di tappe doppie
- [x] Direzione sul telefono: Oggi (squadra e cantieri aperti), Lead (richiami urgenti, chiamata con un tocco, segna contattato), Preventivi (stato, filtro, apertura nel CRM), Numeri (utile, venduto, costi, incassi per cantiere); provate in anteprima con i dati reali, senza modificare nulla
- [ ] App per telefono: provarla su un iPhone/Android vero (finora solo in anteprima), modalità scura da ricontrollare
- [ ] Preventivi sul telefono: il PDF si apre dal CRM nel browser; apertura diretta nell'app da fare
- [x] App operaio/ibrido completa come l'area sul sito: scheda cantiere (ore dalle timbrature, foto prima/durante/fine, info, attrezzi, checklist, chat, segnalazione con foto), calendario, lead con cronologia e nuovo lead, commissioni, ferie e permessi, avvisi, profilo; timbrature invariate, resto in stile crema del CRM. Provata in anteprima come ibrido e come operaio con cantiere e dati di prova, poi rimossi
- [x] Permesso agli operai assegnati di caricare foto nel proprio cantiere (prima era possibile solo alla direzione)
- [ ] App operaio: foto e fotocamera da provare su un telefono vero (in anteprima provato il caricamento da file)
- [ ] App operaio: il preventivo si apre sulla pagina del CRM nel browser, non è una schermata dell'app
- [ ] App operaio: estratto PDF delle commissioni e modifica completa del lead restano sul CRM
- [ ] App direzione: è ancora la versione ridotta (Oggi, Lead, Preventivi, Numeri); da decidere con Gabriel cosa aggiungere
- [ ] Commerciale sul telefono (oggi vede un avviso e resta sul CRM dal sito)
- [ ] Pubblicare il sito prima di preparare l'app per gli store (l'app installata legge i dati dal sito pubblicato)
- [ ] Icona dell'app e pubblicazione su App Store / Google Play (servono gli account sviluppatore Apple e Google, a pagamento)

## App operaio sul sito
- [x] Pausa minima 15 minuti tra «Inizio pausa» e «Fine pausa»: bloccata dal database e mostrata con conto alla rovescia; provata (rifiuto a 2 secondi e a 14:59, accettata a 15:00)
- [x] Nuova grafica della schermata Oggi: console timbrature, ore del mese, barra in basso; provata su telefono 393×706 con utente di prova
- [ ] Calendario, Cantieri, dettaglio cantiere e Profilo dell'operaio hanno ancora la grafica precedente
- [x] Film homepage: versione verticale senza fasce e chiusura leggibile su telefono; verificati schermo 393×706, audio, loop e film originale su computer.

## Sito: pagine pubbliche al livello della homepage (bozza, non pubblicare)
- [x] Kit di blocchi (src/components/kit) + Parquet e dettaglio collezioni; verificati su computer e telefono, IT e DE
- [x] Cladding & Ceiling, Outdoor (Externo/Decking), Sopraelevati; verificati su computer e telefono, IT/EN/DE/FR
- [x] Esterni unificati come Outdoor Selection: unica voce menu e stessa pagina ai due indirizzi esistenti; Externo resta nome prodotto
- [x] Laminati tecnici: pagina principale con kit, foto mantenuta e testi IT/EN/DE/FR; verificati telefono, galleria, formati e apertura collezione
- [x] Dettagli delle sette collezioni laminati: restyling con kit e testi in IT/EN/DE/FR
- [x] Realizzazioni (galleria da rivista con filtro, foto alleggerite), Chi siamo (testi sull'offerta attuale), Kalēa Elements, Blog, Zone: rifatte con il kit
- [x] Apertura a tutto schermo del kit su Posatori, Servizi, Zone locali, Sopralluogo, Sostenibilità (3), Discover; titoli puliti su Contatti, Diventa partner, Preventivo online, Visualizzatore, Normative, Privacy, Termini, articoli del blog
- [x] Foto provvisorie: Tech sopraelevato (immagine creata), facciata in alta risoluzione e soffitto in legno (sito Ravaioli) — da sostituire con foto vere di Gabriel
- [ ] Corpo delle pagine ancora con le sezioni precedenti (solo apertura rifatta): Diventa partner, Posatori certificati, Normative, Sostenibilità (3), Servizi, Zone locali, Sopralluogo, Discover Kalēa
- [ ] Sostenibilità (3) e Normative parlano ancora di ossido di magnesio e vecchi prodotti: testi da decidere con Gabriel
- [ ] Realizzazioni: titoli e località dei progetti da confermare; prima/dopo in attesa di foto reali dei cantieri
- [ ] Testi lunghi delle collezioni parquet in EN/DE/FR (oggi solo in italiano)

- [x] Area tecnica nascosta, Discover Kalēa con le sei card attuali, contatti del bot con consenso in dashboard "Da richiamare subito"; verificati in anteprima (dashboard con dati simulati)
- [x] Chatbot: offerta aggiornata, link nella chat, raccolta contatti con consenso; verificati in anteprima salvataggio, Telegram e assenza di doppioni
- [x] Homepage: video a tutta schermata con comandi sopra; verificati dimensioni, avvio muto, audio e pausa su computer, telefono e anteprima
- [x] Homepage: film allegato al posto della hero, da 40,4 a 6,9 MB, avvio muto e comando audio; verificati desktop e telefono
- [x] Mappa: tutti i cantieri, coordinate salvate e conteggi completi; verificati dati reali con account di prova (7 localizzati su 9, 2 senza indirizzo)
- [x] Homepage villa: eliminare piscina, ceramiche, Hypermatt e nomi di prodotto dalla sequenza
- [x] Homepage villa: posa interna passo passo prima degli esterni, solo foto reali e link delle sei card
- [x] Homepage villa: verificare nuova sequenza e collegamenti su desktop, iPad e telefono
- [x] Preventivi: passaggio 1 “Intestazione & Cliente”, passaggio 2 “Calcolo & Verifica”
- [x] Copertina: foto allegata da Gabriel inserita; verificati PDF 35/36, logo e dati invariati
- [x] Copertina PDF e anteprima: logo senza riquadro bianco e validità spostata a destra, verificati sul KAL-2026-036
- [x] PDF preventivi: logo originale ad alta risoluzione, intestazione rimossa dalle pagine interne e linea totale allineata; verificato sul KAL-2026-014
- [x] Restyling grafico preventivi: copertina, dettagli e condizioni, senza cambiare dati; mantenere il logo originale
- [x] Verifica PDF 35/36: contenuti identici, testo selezionabile, nessuna riga tagliata
- [x] Vendita segnata pagata in automatico quando tutte le rate sono incassate
- [x] Woodco doppio unificato
- [x] Cantieri Villongo e Milano collegati al cliente
- [x] Avviso alla conversione se il margine è ≥95% (costi mancanti)
- [x] Funzioni interne del database chiuse al pubblico
- [x] IVA fattura Woodco ORD-12039 (22% inclusa)
- [ ] Fattura MGO — attende dati reali da Gabriel
- [ ] Costi reali vendite Danesi, Ghilardi, Nava, Alin Burda — attende dati
- [x] Ordine fornitore consegnato → carico magazzino automatico
- [x] Timbrature → giornate cantiere (pulsante "Importa da timbrature")
- [x] Vista qualifica lead (schede tecniche / chatbot / partner)
- [x] Modulo Diventa Partner salva nel CRM e avvisa su Telegram
- [ ] Email dal sito (Contatti e Partner) — manca il servizio email: serve dominio email configurato
- [ ] Account per Luca Posatore — serve la sua email
- [x] Timbrature riconoscono il cantiere dalla posizione GPS; coordinate cantieri compilate
- [x] Fatture Nava N3 e Kronos 6 registrate e incassate
- [ ] Date fine lavori mancanti in 4 cantieri
- [x] Pulsante assistente CRM spostabile e senza coprire la paginazione
- [x] Condizioni dedicate per fornitura e posa negli appalti pubblici
- [x] PDF preventivi: scritte intere tra una pagina e la successiva, verificato su KAL-2026-036
- [x] Pagina "Posatori certificati" (/posatori-certificati) in IT/EN/DE/FR, collegata da card homepage e footer
- [ ] Foto reali dei posatori da inserire in src/data/installers.ts (6 slots pronti)
- [x] Posatori certificati: foto coerenti per decking, cladding esterno e parquet interno, verificate desktop/mobile
- [x] Posatori certificati: hero più alta su schermi bassi, titolo completo e non coperto dal menu

## Riordino CRM (audit 22/11)
- [x] Passo 1: elenco record scollegati esportato
- [x] Passo 2: menu in 7 gruppi
- [x] Passi 3-6: unificati fatturato, margini, costi fissi e ore
- [ ] Passo 7: schermata unica "Da collegare" per i record senza legami
- [ ] Passo 8: dettaglio cantiere a schede unificato
- [ ] Passo 9: avviso preventivo/vendita senza collegamento
- [x] Economics commessa: motore unico in src/lib/siteEconomics.ts usato da Dashboard, Marginalità, Margini e scheda cantiere

- [x] Dashboard: Ultimi preventivi reali + cantieri con cliente/luogo/rif
- [x] Passo 4: funzione margine unica (AdminMargini, CantieriMarginalita, SiteEconomics, Budget vs Consuntivo, Analytics)
- [x] Passo 5: costi fissi con regola unica (src/lib/fixedCosts.ts)
- [x] Passo 6: ore lavorate e costo manodopera unificati (src/lib/workedHours.ts)
- [x] QA: paginare tutte le timbrature oltre 1.000 record in ogni schermata ore/costi
- [x] QA: aggiungere Servizi B senza cambiare il tipo appalto selezionato

- [x] Riepiloghi cantiere cliccabili: giornate, spese e materiali con aggiunta/modifica e totali aggiornati

- [x] Aosta: notti fuori informative, materiali IVA inclusa al 22%, due risultati economici coerenti

## Cantieri stile Bitrix (piano 14/12)
- [x] Fonte unica numeri cantiere (src/lib/siteFinancials.ts) usata da Budget, Report, Dashboard cantieri e card
- [x] Card: barra fasi, striscia Venduto/Costi/Utile/Da incassare, scheda Numeri Previsto/Reale, gallerie Prima/Durante/Dopo
- [x] Archiviazione al posto della cancellazione per cantieri, foto, allegati
- [x] Lista Kanban per fase + Elenco + Mappa; card telefono con Chiama/WhatsApp/Naviga
- [x] Automazioni: verbale+foto DOPO per Finito, attività "emetti fattura", chiusura a incasso completo
- [x] Fase 1: vista site_financials, venduto netto, tariffe in Impostazioni (partenza Alzano), card a 6 schede, Economia cantieri unica
- [x] Coerenza numeri in tutto il CRM (clienti, vendite, dashboard, Previsto preventivo, assistente) + test
- [ ] Commissioni: decidere se restano su imponibile/margine salvato (chiesto a Gabriel)
- [ ] Fase 2+: km e responsabile in Generale, documenti per categoria (in attesa di approvazione)
- [ ] Schedulatore squadre con eventi Pioggia/Ferie/Malattia/Subappalto
- [ ] Telefono: barra in basso e pulsante + fotocamera

## Sopralluoghi e pagine (16/12)
- [x] Pagina dedicata "Sopralluogo" in IT/EN/DE/FR con modulo proprio; tutti i pulsanti "Richiedi un sopralluogo" portano lì
- [x] Richieste di sopralluogo su Telegram con tutti i dati e nella nuova sezione CRM "Sopralluoghi" (stato, data, note)
- [x] Interno rifatto: Fornitura e posa (e gli altri due servizi) e Contatti
- [ ] Conferma di Gabriel che il messaggio di prova è arrivato su Telegram
- [x] Vecchia pagina /it/sopralluogo-gratuito unita alla nuova (reindirizzamento, domande frequenti portate nella nuova in 4 lingue)

