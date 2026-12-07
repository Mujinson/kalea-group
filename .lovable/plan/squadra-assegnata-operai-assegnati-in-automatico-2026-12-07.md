# Squadra assegnata = operai assegnati in automatico

## Problema (verificato)
- Il lavoro «Levigatura Squadra 1 - Luca Merelli» oggi ha Luca assegnato come singolo operaio, ma nessuna squadra collegata.
- Le due assegnazioni sono separate: l'app operai, il calendario operai e l'elenco dei cantieri del posatore leggono solo gli operai assegnati uno per uno. Il Planner guarda anche le squadre. Per questo serve fare la cosa due volte.

## Cosa cambia
1. Quando assegni una squadra a un cantiere, tutti i suoi componenti vengono aggiunti in automatico come operai del cantiere, con le stesse date.
2. Se cambi le date della squadra sul cantiere, cambiano anche quelle dei suoi operai.
3. Se togli la squadra dal cantiere, vengono tolti solo gli operai aggiunti in automatico da quella squadra. Chi avevi messo a mano resta.
4. Se aggiungi o togli una persona dalla squadra, viene aggiunta o tolta dai cantieri futuri e in corso di quella squadra. Quelli già chiusi non cambiano.
5. Nella scheda cantiere gli operai arrivati dalla squadra mostrano l'etichetta «da Squadra 1». Chi è già presente a mano non viene duplicato.
6. Allineamento una tantum: i cantieri aperti che hanno già una squadra ricevono i suoi operai mancanti.

## Dettagli tecnici
- Nuova colonna `site_workers.source_crew_assignment_id`, che resta vuota per le assegnazioni manuali.
- Trigger su `crew_assignments` (inserimento, modifica e cancellazione) e su `crew_members` (inserimento e cancellazione) per creare, aggiornare e rimuovere le righe collegate. Se esiste già una riga manuale attiva per lo stesso operaio e cantiere, viene saltata.
- Deve funzionare insieme al trigger esistente `sync_site_dates_to_assignments`, senza cicli.
- `SiteCrewPanel` mostra l'etichetta di provenienza; la cancellazione di un operaio collegato propone di togliere l'intera squadra.
- Riempimento iniziale con una migration; la regola va scritta in AGENTS.md.
