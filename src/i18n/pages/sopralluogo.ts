/** Copy of the site-survey request page, of its form and of the links that lead to it. */
const it = {
  seoTitle: "Richiedi un sopralluogo gratuito | Kalēa®",
  seoDescription: "Richiedi un sopralluogo per parquet, cladding, decking e pavimenti sopraelevati: veniamo a misurare, portiamo i campioni e ti lasciamo un preventivo chiaro, senza impegno.",
  hero: {
    eyebrow: "Senza impegno", title: "Sopralluogo",
    subtitle: "Veniamo da te, misuriamo e guardiamo il lavoro di persona. Poi ricevi un preventivo chiaro, voce per voce.",
    primary: "Compila la richiesta", secondary: "Chiamaci", alt: "Soggiorno con pavimento in legno",
  },
  intro: {
    eyebrow: "Come funziona", title: "Tre passaggi, un solo referente.",
    steps: [
      { title: "Ci lasci i tuoi dati", text: "Compila il modulo: ti richiamiamo entro un giorno lavorativo per fissare data e ora." },
      { title: "Veniamo a misurare", text: "Rilievo delle superfici, verifica del sottofondo e campioni da vedere nella tua luce. Gratuito e senza impegno." },
      { title: "Ricevi il preventivo", text: "Un preventivo scritto e dettagliato, fornitura e posa insieme. Decidi tu, con calma." },
    ],
    call: "Preferisci parlarne a voce?", hours: "Lun–Ven 8:00–12:00 / 13:30–18:00 · Sab 8:00–12:00",
  },
  form: {
    eyebrow: "La tua richiesta", title: "Raccontaci il lavoro.",
    name: "Nome e cognome", phone: "Telefono", email: "Email", city: "Città", address: "Indirizzo del lavoro",
    workType: "Che lavoro ti serve?", workTypePlaceholder: "Scegli il tipo di lavoro",
    workTypes: ["Fornitura e posa pavimento", "Solo posa", "Levigatura e rigenerazione parquet", "Pavimento per esterni", "Rivestimento pareti", "Altro / non lo so ancora"],
    surface: "Superficie indicativa (m²)", preferredTime: "Quando preferisci essere richiamato?",
    times: ["Mattina", "Pomeriggio", "Sera", "Indifferente"],
    message: "Descrivi il lavoro", messagePlaceholder: "Es. soggiorno e cucina, pavimento esistente in piastrelle…",
    optional: "facoltativo", privacyBefore: "Ho letto e accetto la", privacyLink: "informativa privacy",
    submit: "Invia la richiesta di sopralluogo", sending: "Invio in corso…",
    errorRequired: "Campo obbligatorio.", errorPhone: "Inserisci un numero di telefono valido.", errorEmail: "Inserisci un'email valida.",
    errorPrivacy: "Devi accettare l'informativa privacy.", errorSend: "Qualcosa è andato storto. Riprova o chiamaci direttamente.",
    doneTitle: "Richiesta inviata.", doneText: "Grazie. Ti richiamiamo entro un giorno lavorativo per fissare il sopralluogo. Se hai fretta, chiamaci:",
  },
  faq: {
    title: "Domande frequenti",
    items: [
      { q: "Il sopralluogo è davvero gratuito?", a: "Sì. Veniamo a prendere le misure e a valutare il lavoro senza nessun costo e senza impegno da parte tua." },
      { q: "Quanto tempo passa tra la richiesta e il preventivo?", a: "Ti ricontattiamo entro un giorno lavorativo per fissare il sopralluogo. Dopo il sopralluogo, il preventivo arriva in pochi giorni." },
      { q: "Fate anche solo la posa, se ho già il materiale?", a: "Sì, valutiamo anche lavori di sola posa. Il sopralluogo serve proprio a capire cosa conviene nel tuo caso." },
      { q: "In quali zone lavorate?", a: "La nostra sede è a Desenzano del Garda e lavoriamo soprattutto in Lombardia — Brescia, Verona, Bergamo, Milano, Como e tutto il Lago di Garda — ma valutiamo lavori in tutta Italia." },
    ],
  },
  info: { title: "Ti serve solo un'informazione?", text: "Per campioni, schede tecniche o domande sui prodotti scrivici dalla pagina Contatti.", cta: "Richiedi informazioni" },
  band: { eyebrow: "Hai un lavoro da fare?", title: "Richiedi un sopralluogo", text: "Veniamo a misurare e ti lasciamo un preventivo chiaro. Ha una pagina e un modulo dedicati.", cta: "Vai alla richiesta" },
  service: {
    survey: "Richiedi un sopralluogo", info: "Richiedi informazioni", others: "Altri servizi", method: "Il metodo",
    ctaEyebrow: "Dal sopralluogo alla posa", ctaTitle: "Partiamo dal sopralluogo.", ctaText: "Veniamo a vedere il lavoro, portiamo i campioni e ti lasciamo un preventivo chiaro.",
  },
};

export const sopralluogoCopy: Record<"it" | "en" | "de" | "fr", typeof it> = {
  it,
  en: {
    seoTitle: "Request a free site visit | Kalēa®",
    seoDescription: "Request a site visit for parquet, cladding, decking and raised floors: we measure, bring the samples and leave you a clear quote, with no obligation.",
    hero: {
      eyebrow: "No obligation", title: "Site visit",
      subtitle: "We come to you, measure and see the job in person. Then you receive a clear, itemised quote.",
      primary: "Fill in the request", secondary: "Call us", alt: "Living room with wooden floor",
    },
    intro: {
      eyebrow: "How it works", title: "Three steps, one contact.",
      steps: [
        { title: "Leave us your details", text: "Fill in the form: we call you back within one working day to set date and time." },
        { title: "We come to measure", text: "Survey of the surfaces, subfloor check and samples to see in your own light. Free and with no obligation." },
        { title: "You receive the quote", text: "A written, detailed quote, supply and installation together. You decide, in your own time." },
      ],
      call: "Prefer to talk it through?", hours: "Mon–Fri 8:00–12:00 / 13:30–18:00 · Sat 8:00–12:00",
    },
    form: {
      eyebrow: "Your request", title: "Tell us about the job.",
      name: "Full name", phone: "Phone", email: "Email", city: "Town", address: "Address of the job",
      workType: "What do you need?", workTypePlaceholder: "Choose the type of work",
      workTypes: ["Floor supply and installation", "Installation only", "Parquet sanding and restoration", "Outdoor flooring", "Wall cladding", "Other / not sure yet"],
      surface: "Approximate area (m²)", preferredTime: "When should we call you back?",
      times: ["Morning", "Afternoon", "Evening", "Any time"],
      message: "Describe the job", messagePlaceholder: "E.g. living room and kitchen, existing tiled floor…",
      optional: "optional", privacyBefore: "I have read and accept the", privacyLink: "privacy policy",
      submit: "Send the site visit request", sending: "Sending…",
      errorRequired: "Required field.", errorPhone: "Enter a valid phone number.", errorEmail: "Enter a valid email.",
      errorPrivacy: "You must accept the privacy policy.", errorSend: "Something went wrong. Try again or call us directly.",
      doneTitle: "Request sent.", doneText: "Thank you. We call you back within one working day to arrange the visit. If it is urgent, call us:",
    },
    faq: {
      title: "Frequently asked questions",
      items: [
        { q: "Is the site visit really free?", a: "Yes. We come to take the measurements and assess the job at no cost and with no obligation on your part." },
        { q: "How long between the request and the quote?", a: "We call you back within one working day to arrange the visit. After the visit, the quote arrives within a few days." },
        { q: "Do you also do installation only, if I already have the material?", a: "Yes, we also consider installation-only jobs. The site visit is exactly what tells us what makes sense in your case." },
        { q: "Which areas do you cover?", a: "We are based in Desenzano del Garda and work mainly in Lombardy — Brescia, Verona, Bergamo, Milan, Como and all of Lake Garda — but we consider jobs throughout Italy." },
      ],
    },
    info: { title: "Just need some information?", text: "For samples, data sheets or questions about the products, write to us from the Contacts page.", cta: "Request information" },
    band: { eyebrow: "Have a job to do?", title: "Request a site visit", text: "We come to measure and leave you a clear quote. It has its own page and form.", cta: "Go to the request" },
    service: {
      survey: "Request a site visit", info: "Request information", others: "Other services", method: "The method",
      ctaEyebrow: "From site visit to installation", ctaTitle: "Let's start with the site visit.", ctaText: "We come to see the job, bring the samples and leave you a clear quote.",
    },
  },
  de: {
    seoTitle: "Kostenloses Aufmaß anfragen | Kalēa®",
    seoDescription: "Aufmaß für Parkett, Cladding, Decking und Doppelböden anfragen: Wir messen aus, bringen Muster mit und erstellen ein klares, unverbindliches Angebot.",
    hero: {
      eyebrow: "Unverbindlich", title: "Aufmaß",
      subtitle: "Wir kommen zu Ihnen, messen aus und sehen uns die Arbeit vor Ort an. Danach erhalten Sie ein klares Angebot, Position für Position.",
      primary: "Anfrage ausfüllen", secondary: "Anrufen", alt: "Wohnzimmer mit Holzboden",
    },
    intro: {
      eyebrow: "So funktioniert es", title: "Drei Schritte, ein Ansprechpartner.",
      steps: [
        { title: "Sie hinterlassen Ihre Daten", text: "Füllen Sie das Formular aus: Wir rufen innerhalb eines Werktags zurück und vereinbaren Tag und Uhrzeit." },
        { title: "Wir messen vor Ort", text: "Aufnahme der Flächen, Prüfung des Untergrunds und Muster in Ihrem Licht. Kostenlos und unverbindlich." },
        { title: "Sie erhalten das Angebot", text: "Ein schriftliches, detailliertes Angebot, Lieferung und Verlegung zusammen. Sie entscheiden in Ruhe." },
      ],
      call: "Lieber persönlich sprechen?", hours: "Mo–Fr 8:00–12:00 / 13:30–18:00 · Sa 8:00–12:00",
    },
    form: {
      eyebrow: "Ihre Anfrage", title: "Erzählen Sie uns von der Arbeit.",
      name: "Vor- und Nachname", phone: "Telefon", email: "E-Mail", city: "Ort", address: "Adresse der Baustelle",
      workType: "Was benötigen Sie?", workTypePlaceholder: "Art der Arbeit wählen",
      workTypes: ["Lieferung und Verlegung", "Nur Verlegung", "Parkett schleifen und aufarbeiten", "Boden für den Außenbereich", "Wandverkleidung", "Anderes / noch unklar"],
      surface: "Ungefähre Fläche (m²)", preferredTime: "Wann dürfen wir zurückrufen?",
      times: ["Vormittag", "Nachmittag", "Abend", "Egal"],
      message: "Beschreiben Sie die Arbeit", messagePlaceholder: "Z. B. Wohnzimmer und Küche, bestehender Fliesenboden…",
      optional: "optional", privacyBefore: "Ich habe die", privacyLink: "Datenschutzerklärung gelesen und akzeptiere sie",
      submit: "Aufmaß-Anfrage senden", sending: "Wird gesendet…",
      errorRequired: "Pflichtfeld.", errorPhone: "Bitte eine gültige Telefonnummer eingeben.", errorEmail: "Bitte eine gültige E-Mail eingeben.",
      errorPrivacy: "Bitte akzeptieren Sie die Datenschutzerklärung.", errorSend: "Etwas ist schiefgelaufen. Versuchen Sie es erneut oder rufen Sie uns an.",
      doneTitle: "Anfrage gesendet.", doneText: "Vielen Dank. Wir rufen innerhalb eines Werktags zurück, um das Aufmaß zu vereinbaren. Wenn es eilt, rufen Sie uns an:",
    },
    faq: {
      title: "Häufige Fragen",
      items: [
        { q: "Ist das Aufmaß wirklich kostenlos?", a: "Ja. Wir messen aus und beurteilen die Arbeit ohne Kosten und ohne Verpflichtung für Sie." },
        { q: "Wie lange dauert es von der Anfrage bis zum Angebot?", a: "Wir rufen innerhalb eines Werktags zurück, um das Aufmaß zu vereinbaren. Nach dem Aufmaß erhalten Sie das Angebot in wenigen Tagen." },
        { q: "Verlegen Sie auch nur, wenn ich das Material schon habe?", a: "Ja, wir prüfen auch reine Verlegearbeiten. Das Aufmaß zeigt, was in Ihrem Fall sinnvoll ist." },
        { q: "In welchen Gebieten arbeiten Sie?", a: "Unser Sitz ist in Desenzano del Garda, wir arbeiten vor allem in der Lombardei — Brescia, Verona, Bergamo, Mailand, Como und am gesamten Gardasee — prüfen aber Arbeiten in ganz Italien." },
      ],
    },
    info: { title: "Sie brauchen nur eine Information?", text: "Für Muster, Datenblätter oder Fragen zu den Produkten schreiben Sie uns über die Kontaktseite.", cta: "Informationen anfordern" },
    band: { eyebrow: "Steht eine Arbeit an?", title: "Aufmaß anfragen", text: "Wir messen aus und erstellen ein klares Angebot. Dafür gibt es eine eigene Seite mit eigenem Formular.", cta: "Zur Anfrage" },
    service: {
      survey: "Aufmaß anfragen", info: "Informationen anfordern", others: "Weitere Leistungen", method: "Die Methode",
      ctaEyebrow: "Vom Aufmaß bis zur Verlegung", ctaTitle: "Beginnen wir mit dem Aufmaß.", ctaText: "Wir sehen uns die Arbeit an, bringen Muster mit und erstellen ein klares Angebot.",
    },
  },
  fr: {
    seoTitle: "Demander une visite technique gratuite | Kalēa®",
    seoDescription: "Demandez une visite technique pour parquet, bardage, terrasse et planchers surélevés : nous prenons les mesures, apportons les échantillons et vous remettons un devis clair, sans engagement.",
    hero: {
      eyebrow: "Sans engagement", title: "Visite technique",
      subtitle: "Nous venons chez vous, prenons les mesures et voyons le chantier sur place. Vous recevez ensuite un devis clair, poste par poste.",
      primary: "Remplir la demande", secondary: "Nous appeler", alt: "Séjour avec sol en bois",
    },
    intro: {
      eyebrow: "Comment ça marche", title: "Trois étapes, un seul interlocuteur.",
      steps: [
        { title: "Vous laissez vos coordonnées", text: "Remplissez le formulaire : nous vous rappelons sous un jour ouvré pour fixer la date et l'heure." },
        { title: "Nous venons mesurer", text: "Relevé des surfaces, contrôle du support et échantillons à voir dans votre lumière. Gratuit et sans engagement." },
        { title: "Vous recevez le devis", text: "Un devis écrit et détaillé, fourniture et pose ensemble. Vous décidez, à votre rythme." },
      ],
      call: "Vous préférez en parler de vive voix ?", hours: "Lun–Ven 8:00–12:00 / 13:30–18:00 · Sam 8:00–12:00",
    },
    form: {
      eyebrow: "Votre demande", title: "Parlez-nous du chantier.",
      name: "Nom et prénom", phone: "Téléphone", email: "E-mail", city: "Ville", address: "Adresse du chantier",
      workType: "De quoi avez-vous besoin ?", workTypePlaceholder: "Choisissez le type de travaux",
      workTypes: ["Fourniture et pose de sol", "Pose seule", "Ponçage et rénovation de parquet", "Sol extérieur", "Revêtement mural", "Autre / je ne sais pas encore"],
      surface: "Surface approximative (m²)", preferredTime: "Quand préférez-vous être rappelé ?",
      times: ["Matin", "Après-midi", "Soir", "Indifférent"],
      message: "Décrivez les travaux", messagePlaceholder: "Ex. séjour et cuisine, sol existant en carrelage…",
      optional: "facultatif", privacyBefore: "J'ai lu et j'accepte la", privacyLink: "politique de confidentialité",
      submit: "Envoyer la demande de visite", sending: "Envoi en cours…",
      errorRequired: "Champ obligatoire.", errorPhone: "Saisissez un numéro de téléphone valide.", errorEmail: "Saisissez un e-mail valide.",
      errorPrivacy: "Vous devez accepter la politique de confidentialité.", errorSend: "Une erreur s'est produite. Réessayez ou appelez-nous directement.",
      doneTitle: "Demande envoyée.", doneText: "Merci. Nous vous rappelons sous un jour ouvré pour fixer la visite. Si c'est urgent, appelez-nous :",
    },
    faq: {
      title: "Questions fréquentes",
      items: [
        { q: "La visite technique est-elle vraiment gratuite ?", a: "Oui. Nous venons prendre les mesures et évaluer les travaux sans aucun frais et sans engagement de votre part." },
        { q: "Combien de temps entre la demande et le devis ?", a: "Nous vous rappelons sous un jour ouvré pour fixer la visite. Après la visite, le devis arrive en quelques jours." },
        { q: "Faites-vous aussi la pose seule, si j'ai déjà le matériau ?", a: "Oui, nous étudions aussi les chantiers de pose seule. La visite sert justement à voir ce qui convient dans votre cas." },
        { q: "Dans quelles zones intervenez-vous ?", a: "Notre siège est à Desenzano del Garda et nous travaillons surtout en Lombardie — Brescia, Vérone, Bergame, Milan, Côme et tout le lac de Garde — mais nous étudions des chantiers dans toute l'Italie." },
      ],
    },
    info: { title: "Vous cherchez seulement une information ?", text: "Pour des échantillons, des fiches techniques ou des questions sur les produits, écrivez-nous depuis la page Contacts.", cta: "Demander des informations" },
    band: { eyebrow: "Un chantier en vue ?", title: "Demander une visite technique", text: "Nous venons mesurer et vous remettons un devis clair. Elle a sa page et son formulaire dédiés.", cta: "Aller à la demande" },
    service: {
      survey: "Demander une visite technique", info: "Demander des informations", others: "Autres services", method: "La méthode",
      ctaEyebrow: "De la visite à la pose", ctaTitle: "Commençons par la visite.", ctaText: "Nous venons voir le chantier, apportons les échantillons et vous remettons un devis clair.",
    },
  },
};

/** Address of the site-survey request page in the given language. */
export const sopralluogoPath = (language: string) => `/${language}/sopralluogo`;
