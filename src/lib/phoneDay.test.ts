/// <reference types="node" />
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { phoneDayState, isExpectedEvent, romeDateKey } from './phoneDay';

const at = (hhmm: string) => `2026-12-21T${hhmm}:00.000Z`;

test('giornata vuota: la prima tappa è la partenza da casa', () => {
  assert.equal(phoneDayState([]).nextEvent, 'start_home');
});

test('pausa aperta: fine pausa ammessa solo 15 minuti dopo l\'inizio', () => {
  const s = phoneDayState([
    { event_type: 'start_home', event_at: at('07:00') },
    { event_type: 'arrive_site', event_at: at('08:00') },
    { event_type: 'pause_start', event_at: at('12:00') },
  ]);
  assert.equal(s.nextEvent, 'pause_end');
  assert.equal(s.pauseEndAllowedAt, at('12:15'));
  assert.equal(s.siteMinutes, 240);
  assert.equal(s.travelMinutes, 60);
});

test('una tappa fuori ordine o ripetuta non è accettata', () => {
  const entries = [{ event_type: 'start_home' as const, event_at: at('07:00') }];
  assert.equal(isExpectedEvent(entries, 'arrive_site'), true);
  assert.equal(isExpectedEvent(entries, 'start_home'), false);
  assert.equal(isExpectedEvent(entries, 'leave_site'), false);
});

test('giornata chiusa dopo l\'arrivo a casa: nessuna tappa successiva', () => {
  const s = phoneDayState([
    { event_type: 'start_home', event_at: at('07:00') },
    { event_type: 'arrive_site', event_at: at('08:00') },
    { event_type: 'pause_start', event_at: at('12:00') },
    { event_type: 'pause_end', event_at: at('12:30') },
    { event_type: 'leave_site', event_at: at('17:00') },
    { event_type: 'arrive_home', event_at: at('18:00') },
  ]);
  assert.equal(s.dayClosed, true);
  assert.equal(s.nextEvent, null);
  assert.equal(s.pauseMinutes, 30);
});

test('la data del giorno segue l\'ora italiana', () => {
  assert.equal(romeDateKey(new Date('2026-12-21T23:30:00Z')), '2026-12-22');
});
