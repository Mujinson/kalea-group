/// <reference types="node" />
import { describe, test as it } from "node:test";
import { strict as assert } from "node:assert";
import { nextRevisionNumber, revisionBase } from './quoteRevision';

describe('revisioni preventivo', () => {
  it('la prima revisione diventa /B', () => {
    assert.equal(nextRevisionNumber('KAL-2026-037', ['KAL-2026-037']), 'KAL-2026-037/B');
  });
  it('la successiva diventa /C, anche partendo dall\'originale', () => {
    assert.equal(nextRevisionNumber('KAL-2026-037', ['KAL-2026-037', 'KAL-2026-037/B']), 'KAL-2026-037/C');
    assert.equal(nextRevisionNumber('KAL-2026-037/B', ['KAL-2026-037', 'KAL-2026-037/B']), 'KAL-2026-037/C');
  });
  it('non riusa una lettera già presente e ignora altri preventivi', () => {
    assert.equal(nextRevisionNumber('KAL-2026-037/B', ['KAL-2026-037/D', 'KAL-2026-0371/F', 'KAL-2026-038/E', null]), 'KAL-2026-037/E');
  });
  it('dopo Z prosegue con AA', () => {
    assert.equal(nextRevisionNumber('KAL-2026-037/Z', []), 'KAL-2026-037/AA');
  });
  it('toglie la lettera dal numero', () => {
    assert.equal(revisionBase('KAL-2026-037/C'), 'KAL-2026-037');
    assert.equal(revisionBase('KAL-2026-037'), 'KAL-2026-037');
  });
});
