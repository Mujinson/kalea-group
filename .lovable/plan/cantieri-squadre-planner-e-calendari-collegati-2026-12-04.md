# Cantieri, squadre, Planner e calendari collegati

## Cosa ho verificato
- Squadre: oggi non esiste nessuna squadra e nessuna assegnazione di squadra. Luca è assegnato come operaio singolo a 3 cantieri, ma la scheda cantiere legge solo le squadre, quindi scrive "Nessuna squadra assegnata".
- Date cantiere: esistono due coppie di date (inizio/fine reali e inizio/fine previste). Ogni pagina sceglie in ordine diverso: il Planner usa prima la fine reale e poi la prevista, la scheda mostra entrambe. Se allunghi la data prevista ma c'è già una fine reale, il Planner non cambia.
- Calendari: la pagina Appuntamenti mostra ancora il vecchio calendario Google incorporato (che su telefono non funziona); Dashboard e Planner usano quello nuovo. Gli appuntamenti del CRM non sono collegati ai cantieri.

## Passi (uno alla volta, ognuno da approvare)
1. **Squadra 1 con Luca.** Creo "Squadra 1" con Luca come membro e la assegno ai suoi 3 cantieri attuali con le date del cantiere. Le assegnazioni singole restano (non cancello nulla).
2. **Una sola regola per le date.** Un unico punto decide inizio e fine del cantiere (fine prevista vince finché il cantiere non è chiuso). Lo usano lista cantieri, scheda, Planner, Dashboard e calendario operai.
3. **Le date si propagano da sole.** Quando cambi le date nella lista o nella scheda cantiere, le assegnazioni di squadra/operai di quel cantiere si allungano o accorciano automaticamente; il Planner e i calendari si aggiornano subito. Spostando un blocco nel Planner, si aggiornano le date del cantiere.
4. **Assegnare una volta sola.** In scheda cantiere un solo riquadro "Squadra e operai": scegli una squadra (ne vedi i membri) o un operaio singolo. Lo stesso dato compare in Planner, Timbrature, costi manodopera e app operaio.
5. **Calendario unico.** Appuntamenti, Planner e Dashboard mostrano lo stesso calendario: appuntamenti CRM + giornate cantiere/squadre + Google "Kalea Team". Tolgo il vecchio calendario incorporato. Opzionale: creare automaticamente l'evento Google quando un cantiere ha date.
6. **Verifica.** Cambio una data in un cantiere di prova e controllo che compaia uguale in lista, scheda, Planner, Dashboard e calendario, da computer e telefono.

## Dettagli tecnici
- Tabelle: crews, crew_members, crew_assignments, site_workers, construction_sites (start_date, end_date, planned_start_date, planned_end_date), appointments.
- File: src/components/admin/cantieri/SiteCrewPanel.tsx, src/pages/admin/AdminPlanner.tsx, src/lib/planner.ts, src/pages/admin/AdminCantiereDetail.tsx, src/pages/admin/AdminAppointments.tsx, src/pages/admin/AdminOverview.tsx, src/pages/role-app/OperaioCalendario.tsx.
- Nuova funzione unica resolveSiteDates in src/lib/planner.ts con test; propagazione date con trigger sul database solo per assegnazioni che coprivano l'intero periodo (quelle parziali non si toccano).
- Nessuna cancellazione; nessun impatto su PDF, preventivi, campagne, Telegram, form pubblici.
