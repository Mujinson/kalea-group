import { describe, it } from 'node:test';
import { strict as assert } from 'node:assert';
import { urgentCallbacks, callbackRequest, callbackInterest, callbackTiming, type CallbackLead } from './urgentCallbacks';

const lead = (over: Partial<CallbackLead>): CallbackLead => ({
  id: '1', name: 'Mario Rossi', phone: '+39 320 123 4567', email: null, city: 'Bergamo', message: 'Sopralluogo per parquet',
  notes: 'Richiesta arrivata dall’assistente del sito. Consenso al ricontatto: sì.\nInteresse: Parquet\nQuando richiamare: dopo le 18\nPagina: /it/parquet',
  project_sqm: '80 mq', created_at: '2026-12-16T10:00:00Z', source: 'chatbot_website', status: 'nuovo', ...over,
});

describe('contatti urgenti da richiamare', () => {
  it('mostra chi ha lasciato i dati al bot e non è ancora stato contattato, dal più vecchio', () => {
    const out = urgentCallbacks([lead({ id: 'b', created_at: '2026-12-16T12:00:00Z' }), lead({ id: 'a' })]);
    assert.deepEqual(out.map((l) => l.id), ['a', 'b']);
  });
  it('toglie chi è già stato contattato, archiviato, da non contattare, senza consenso o arrivato da altre fonti', () => {
    assert.deepEqual(urgentCallbacks([
      lead({ status: 'contattato' }), lead({ archived_at: '2026-12-16T11:00:00Z' }),
      lead({ do_not_contact: true }), lead({ source: 'import_crm' }), lead({ notes: 'Interesse: Parquet' }),
    ]), []);
  });
  it('riporta richiesta, interesse e momento preferito lasciati dal cliente', () => {
    assert.equal(callbackRequest(lead({})), 'Sopralluogo per parquet');
    assert.equal(callbackInterest(lead({})), 'Parquet');
    assert.equal(callbackTiming(lead({})), 'dopo le 18');
  });
  it('per i contatti salvati prima usa la prima riga delle note come richiesta', () => {
    assert.equal(callbackRequest(lead({ message: null, notes: 'Decking per terrazzo\nInteresse: Decking' })), 'Decking per terrazzo');
  });
});
