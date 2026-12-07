# Assistente Kalēa ovunque + Cronoprogramma

## Cosa otterrai
1. **Assistente su tutte le pagine del CRM** (stesso pulsante trascinabile di oggi). Sa su quale pagina/cantiere sei e risponde su qualsiasi dato: cantieri, utili, perdite, costi, preventivi, lead, timbrature, calendario.
2. **Fa le cose, non solo risponde.** Esempi:
   - "Agrinova a Cremona non parte più il 9 ma il 14 dicembre" → sposta l'inizio (e la fine mantenendo la stessa durata in giorni lavorativi) del cantiere; per la regola unica delle date si aggiornano Planner, calendari, squadre, app operai, lista cantieri.
   - "Aggiungi 120 € di noleggio al cantiere Aosta", "cambia il prezzo pattuito a 14.000 €", "segna il materiale X consegnato".
   - Prima di ogni modifica mostra una **scheda di conferma** ("Sposto Agrinova dal 9/12 al 14/12, fine 19/12 → 22/12. Confermi?"). Solo dopo il tuo OK scrive. Ogni modifica resta registrata (chi, quando, cosa) e si può annullare.
3. **"Quando ho il primo spazio libero?"** — es. "100 mq di parquet, circa 6 giorni lavorativi": guarda cantieri pianificati, assegnazioni squadre, ferie/permessi e blocchi di disponibilità, salta sabati/domeniche e festività, e risponde con le prime date libere per squadra ("Squadra 1 libera dal 15 al 22 gennaio").
4. **Avvisi Telegram**: 2 giorni lavorativi prima dell'inizio di ogni cantiere ricevi "Sta per iniziare il cantiere Agrinova – Cremona, 14/12, squadra…, indirizzo…". Se la data cambia, l'avviso segue la nuova data (mai doppi).
5. **Cronoprogramma** nuovo nel Planner:
   - Diagramma a barre (Gantt) per cantiere e per squadra, giorni/settimane/mesi, festivi in grigio.
   - Trascini una barra per spostare il cantiere, ne allunghi il bordo per cambiare la durata (stessa conferma e stessa regola date).
   - Fasi per cantiere (es. consegna materiale, massetto, posa, finiture, collaudo) con dipendenze: se slitta una fase, slittano quelle dopo.
   - Conflitti evidenziati in rosso (squadra su due cantieri, operaio in ferie, materiale non consegnato prima della posa).
   - Linea di oggi, avanzamento % da timbrature, esportazione PDF del cronoprogramma da mandare al cliente.

## Ordine di lavoro
1. Assistente globale con contesto della pagina + strumenti di lettura completi (cantieri, economics dal motore unico, preventivi, vendite, timbrature, calendario).
2. Strumenti di modifica con scheda di conferma e registro modifiche.
3. Ricerca primo spazio libero.
4. Avvisi Telegram giornalieri.
5. Cronoprogramma (Gantt, trascinamento, fasi, conflitti, PDF).

## Dettagli tecnici
- Evolvere `crm-assistant` (oggi 6 strumenti solo lettura, chiamate gateway raw) passando a `@lovable.dev/ai-gateway` con `streamResponse` sul modello di default, function tools.
- Nuovi tools lettura: `get_site_economics` (riusa la logica di `siteEconomics.ts` portata in `_shared`), `list_sites`, `get_calendar`, `find_free_slot`. Tools scrittura in modalità "proposta": la funzione restituisce un'azione pendente (`assistant_pending_actions`: id, user_id, tool, payload, diff, status); l'utente conferma dal frontend → endpoint `crm-assistant/confirm` esegue con il JWT dell'utente (RLS rispettata, solo admin per prezzi/costi). Tabella `assistant_action_log` per storico e annulla.
- Spostamento cantiere: aggiorna `planned_start_date/planned_end_date` (o reali se chiuso secondo `resolveSiteDates`); il trigger esistente propaga a `crew_assignments`/`site_workers`; evento Google Calendar "Kalea Team" aggiornato via `google-calendar-events`.
- Giorni lavorativi: riuso `_shared/workdays.ts` (già testato) per durate, slot liberi e avviso a 2 giorni.
- Avvisi: nuova funzione `site-start-reminders` su cron giornaliero (8:00), tabella `site_start_reminders_sent(site_id, start_date)` per dedup; invio tramite il bot Telegram esistente alle chat approvate in `telegram_allowed_chats`.
- Contesto pagina: `CrmAssistantChat` montato in `AdminLayout` con route + id entità correnti passati nel body.
- Cronoprogramma: nuova tabella `site_phases(site_id, name, start, end, depends_on, sort)`; componente Gantt custom in `AdminPlanner` (drag con pointer events, nessuna libreria pesante); conflitti calcolati in `src/lib/schedule.ts` con test.
- Test: free-slot, shift con durata lavorativa, dedup avvisi, conflitti.

## Optional ideas
- Comandi vocali all'assistente (esiste già `voice-transcribe`).
- Stesso assistente anche su Telegram (scrivi al bot "sposta Agrinova al 14").
