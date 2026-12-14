/// <reference types="node" />
import { describe, test } from 'node:test';
import { strict as assert } from 'node:assert';
import { resolveSitePhase, finishBlockers, shouldAutoClose, phaseMatchesFilter } from './sitePhases';

describe('fasi cantiere', () => {
  test('mappa gli stati esistenti senza perderli', () => {
    assert.equal(resolveSitePhase(null, 'pianificato'), 'programmato');
    assert.equal(resolveSitePhase(null, 'in_corso'), 'in_corso');
    assert.equal(resolveSitePhase(null, 'sospeso'), 'sospeso');
    assert.equal(resolveSitePhase(null, 'completato'), 'finito');
    assert.equal(resolveSitePhase(null, 'annullato'), 'annullato');
    assert.equal(resolveSitePhase('da_fatturare', 'completato'), 'da_fatturare');
  });
  test('Finito richiede foto DOPO e verbale', () => {
    assert.equal(finishBlockers('finito', 0, false).length, 2);
    assert.equal(finishBlockers('finito', 3, true).length, 0);
    assert.equal(finishBlockers('in_corso', 0, false).length, 0);
  });
  test('chiude solo quando tutto è incassato', () => {
    assert.equal(shouldAutoClose('da_fatturare', 1000, 1000, 1000), true);
    assert.equal(shouldAutoClose('da_fatturare', 1000, 600, 1000), false);
    assert.equal(shouldAutoClose('in_corso', 1000, 1000, 1000), false);
  });
  test('filtri', () => {
    assert.equal(phaseMatchesFilter('materiale_ordinato', 'programmati'), true);
    assert.equal(phaseMatchesFilter('chiuso', 'finiti'), true);
  });
});
