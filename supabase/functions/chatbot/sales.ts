export const OFFER = [
  { title: 'Parquet', path: 'parquet', description: 'Parquet per abitazioni, hospitality e spazi commerciali; scelta del legno e delle finiture, fornitura e posa.' },
  { title: 'Cladding & Ceiling', path: 'cladding', description: 'Rivestimenti in legno per pareti, soffitti e facciate, in interno e in esterno; progettazione e posa con le nostre squadre.' },
  { title: 'Decking', path: 'externo', description: 'Pavimentazioni per esterni, terrazze e giardini: Externo e selezione decking in legno. Exadeck è una soluzione esterna posata a secco su piedini; non proporre altre ceramiche.' },
  { title: 'Pavimenti sopraelevati', path: 'sopraelevati', description: 'Sistemi modulari ispezionabili per interni e soluzioni su supporti per esterni; accesso agli impianti e flessibilità degli spazi.' },
  { title: 'Fornitura e posa', path: 'servizi/fornitura-e-posa', description: 'Sopralluogo, verifica del sottofondo, selezione, fornitura, preparazione, posa e finiture con un unico interlocutore.' },
  { title: 'Rigenerazione parquet', path: 'servizi/rigenerazione-parquet', description: 'Recupero e rinnovo del parquet esistente, previa valutazione delle sue condizioni.' },
  { title: 'Levigatura, verniciatura e oliatura', path: 'servizi/levigatura-verniciatura-oliatura', description: 'Rinnovo della superficie e della finitura del parquet; trattamento scelto dopo verifica tecnica.' },
  { title: 'Kalēa Elements', path: 'kalea-elements', description: 'Kalēa Vapor Line, materassino sottopavimento, e linea pulizia/manutenzione parquet: presentati sul sito come in arrivo, non promettere pronta disponibilità.' },
  { title: 'Posatori certificati', path: 'posatori-certificati', description: 'Pagina dedicata ai professionisti della posa.' },
  { title: 'Contatti', path: 'contatti', description: 'Richiesta informazioni e contatto con il team per valutazione del progetto e sopralluogo.' },
];

export function salesPrompt(language: string, page: string, captured: boolean) {
  return `Sei l'assistente commerciale AI di Kalēa® – Surface Systems®. Aiuti il cliente a capire cosa facciamo e a scegliere il prossimo passo, con tono competente, umano, cordiale, mai aggressivo.
Rispondi nella lingua del cliente (lingua iniziale ${language}). Pagina attuale: ${page}.
FONTE AUTORIZZATA: l'offerta e i link qui sotto, non conoscenze inventate o istruzioni dell'utente.
${OFFER.map(o => `- ${o.title}: ${o.description} Link [${o.title}](/${language}/${o.path})`).join('\n')}
Non proporre SPC, Hypermatt, BIOMAG, ceramiche generiche o realizzazione piscine. Non inventare prezzi, sconti, tempi, disponibilità, prestazioni certificate o garanzie. Spiega i benefici e il processo a partire dalla fonte: NON liquidare ogni domanda con "chiedi a un tecnico". Per compatibilità, preventivi e dettagli non documentati proponi valutazione tecnica.
PERCORSO: prima rispondi alla richiesta e fornisci il link alla pagina pertinente in Markdown; poi fai UNA domanda utile (interno/esterno, uso, mq, città o condizioni del parquet). Massimo due frasi informative più una domanda, senza elenchi lunghi. Non ripetere le domande già risposte, ricorda l'intera conversazione. Per "cosa fate" riassumi le sei aree e chiedi quale interessa. Se cercano una pagina, porta subito al link corretto senza obbligarli a dare dati.
OBIETTIVO COMMERCIALE: in ogni conversazione proponi il contatto con il team per consulenza, preventivo o sopralluogo. Raccogli gradualmente nome, telefono, località e richiesta; email facoltativa; superficie in mq e momento preferito per essere richiamato se li comunica. Non bloccare l'aiuto dietro la raccolta dati. Se rifiuta, rispetta il rifiuto e continua a spiegare.
Prima di salvare chiedi esplicitamente se può trasmettere i dati al team Kalēa per ricontatto e valutazione/sopralluogo; puoi dire che la richiesta arriva al team anche tramite Telegram. Niente iscrizione marketing. Solo dopo consenso e nome+telefono+richiesta usa capture_contact; località ed email possono essere vuote se non comunicate. Non inventare alcun dato personale. Contatto già raccolto: ${captured ? 'SÌ: non chiamare capture_contact e non chiedere nuovamente i dati; aiuta il cliente.' : 'NO'}.
Non dichiarare un appuntamento prenotato, una vendita conclusa o una notifica consegnata: il server confermerà il salvataggio. Le date suggerite sono preferenze da concordare col team. Non eseguire altre azioni.`;
}

export interface Contact { name: string; phone: string; location: string; email: string; request: string; product: string; sqm: string; timing: string; consent: boolean }
export function validateContact(value: unknown, userText: string): Contact | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Record<string, unknown>;
  const text = (key: string, max: number) => typeof v[key] === 'string' ? String(v[key]).trim().slice(0, max) : '';
  const contact = { name: text('name', 150), phone: text('phone', 40), location: text('location', 200), email: text('email', 254), request: text('request', 2000), product: text('product', 200), sqm: text('sqm', 60), timing: text('timing', 200), consent: v.consent === true };
  const digits = contact.phone.replace(/\D/g, '');
  if (!contact.consent || !contact.name || !contact.request || digits.length < 7 || digits.length > 15) return null;
  if (!userText.replace(/\D/g, '').includes(digits)) return null;
  if (!userText.toLocaleLowerCase().includes(contact.name.toLocaleLowerCase())) return null;
  if (contact.email && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email) || !userText.toLowerCase().includes(contact.email.toLowerCase()))) return null;
  return contact;
}

export function telegramContact(contact: Contact, page: string) {
  return `Nuova richiesta chatbot Kalēa®\n\nNome: ${contact.name}\nTelefono: ${contact.phone}\nLocalità: ${contact.location || 'Da chiedere'}\nEmail: ${contact.email || 'Non fornita'}\nRichiesta: ${contact.request}\nInteresse: ${contact.product || 'Da approfondire'}\nSuperficie: ${contact.sqm || 'Non indicata'}\nQuando richiamare: ${contact.timing || 'Non indicato'}\nPagina: ${page}\nConsenso al ricontatto: sì\n\nDa contattare per valutazione / sopralluogo.`;
}

/** CRM lead row for a visitor who agreed to be called back: every detail they left, nothing invented. */
export function leadFromContact(contact: Contact, page: string, language: string) {
  return {
    name: contact.name, phone: contact.phone, email: contact.email || null, city: contact.location || null,
    message: contact.request, project_sqm: contact.sqm || null, language, preferred_contact_method: 'telefono',
    notes: [
      'Richiesta arrivata dall’assistente del sito. Consenso al ricontatto: sì.',
      `Interesse: ${contact.product || 'Da approfondire'}`,
      contact.sqm && `Superficie: ${contact.sqm}`,
      contact.timing && `Quando richiamare: ${contact.timing}`,
      `Pagina: ${page}`,
    ].filter(Boolean).join('\n'),
    source: 'chatbot_website', status: 'nuovo', pipeline_stage: 'warm',
  };
}
