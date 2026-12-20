/** Visitors who asked the site assistant to be called back, with their consent: shown as urgent until someone contacts them. */
export interface CallbackLead {
  id: string; name: string | null; phone: string | null; email: string | null; city: string | null;
  message: string | null; notes: string | null; project_sqm: string | null; created_at: string;
  source: string | null; status: string | null; do_not_contact?: boolean | null;
  archived_at?: string | null; deleted_at?: string | null;
}

export const CALLBACK_SOURCE = 'chatbot_website';
/** Written into the lead notes by the assistant only when the visitor agreed to be called back. */
export const CALLBACK_CONSENT = 'Consenso al ricontatto';

/** Still to call: arrived from the assistant with consent, never contacted, not archived or opted out. Oldest request first. */
export function urgentCallbacks<T extends CallbackLead>(leads: T[]): T[] {
  return leads
    .filter((l) => l.source === CALLBACK_SOURCE && l.status === 'nuovo' && (l.notes || '').includes(CALLBACK_CONSENT) && !l.archived_at && !l.deleted_at && !l.do_not_contact)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
}

const noteLine = (lead: CallbackLead, label: string) =>
  (lead.notes || '').split('\n').find((line) => line.startsWith(`${label}: `))?.slice(label.length + 2).trim() || '';

/** What the visitor asked for, in their words (older leads kept it as the first line of the notes). */
export function callbackRequest(lead: CallbackLead): string {
  return (lead.message || '').trim() || (lead.notes || '').split('\n')[0]!.trim();
}
export const callbackInterest = (lead: CallbackLead) => noteLine(lead, 'Interesse');
export const callbackTiming = (lead: CallbackLead) => noteLine(lead, 'Quando richiamare');
