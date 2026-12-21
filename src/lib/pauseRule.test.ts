/// <reference types="node" />
import { describe, it } from 'node:test';
import { strict as assert } from 'node:assert';
import { MIN_PAUSE_MINUTES, pauseEndWaitMs, pauseEndAllowedAt, isPauseTooShortError, formatCountdown } from './pauseRule';

const start = { event_type: 'pause_start', event_at: '2026-12-21T11:00:00.000Z' };
const at = (iso: string) => new Date(iso);

describe('pausa minima', () => {
  it('dura almeno 15 minuti', () => {
    assert.equal(MIN_PAUSE_MINUTES, 15);
  });

  it('non permette la fine pausa nello stesso minuto o pochi secondi dopo', () => {
    assert.equal(pauseEndWaitMs([start], at('2026-12-21T11:00:00.000Z')), 15 * 60_000);
    assert.equal(pauseEndWaitMs([start], at('2026-12-21T11:00:02.000Z')), 15 * 60_000 - 2_000);
  });

  it('non permette la fine pausa a 14 minuti e 59 secondi', () => {
    assert.equal(pauseEndWaitMs([start], at('2026-12-21T11:14:59.000Z')), 1_000);
  });

  it('permette la fine pausa da 15 minuti in poi', () => {
    assert.equal(pauseEndWaitMs([start], at('2026-12-21T11:15:00.000Z')), 0);
    assert.equal(pauseEndWaitMs([start], at('2026-12-21T12:00:00.000Z')), 0);
    assert.equal(pauseEndAllowedAt([start])?.toISOString(), '2026-12-21T11:15:00.000Z');
  });

  it('senza pausa aperta non c\'è attesa', () => {
    assert.equal(pauseEndWaitMs([], at('2026-12-21T11:00:00.000Z')), 0);
    const closed = [start, { event_type: 'pause_end', event_at: '2026-12-21T11:30:00.000Z' }];
    assert.equal(pauseEndAllowedAt(closed), null);
  });

  it('riconosce il rifiuto del database e formatta il conto alla rovescia', () => {
    assert.equal(isPauseTooShortError('PAUSA_MINIMA: la pausa deve durare almeno 15 minuti'), true);
    assert.equal(isPauseTooShortError('altro errore'), false);
    assert.equal(formatCountdown(12 * 60_000 + 34_000), '12:34');
  });
});
