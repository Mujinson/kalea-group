/// <reference types="node" />
import { describe, it } from 'node:test';
import { strict as assert } from 'node:assert';
import { cascadePhases, crewConflicts } from './schedule';

describe('cronoprogramma', () => {
  it('se slitta una fase, slittano quelle che dipendono da lei', () => {
    const r = cascadePhases([
      { id: 'a', site_id: 's', name: 'Massetto', start_date: '2026-12-14', end_date: '2026-12-18', depends_on: null, sort: 0 },
      { id: 'b', site_id: 's', name: 'Posa', start_date: '2026-12-17', end_date: '2026-12-20', depends_on: 'a', sort: 1 },
      { id: 'c', site_id: 's', name: 'Finiture', start_date: '2026-12-21', end_date: '2026-12-21', depends_on: 'b', sort: 2 },
    ]);
    assert.equal(r[1]!.start_date, '2026-12-19'); assert.equal(r[1]!.end_date, '2026-12-22');
    assert.equal(r[2]!.start_date, '2026-12-23');
  });
  it('squadra su due cantieri nello stesso periodo è un conflitto', () => {
    const c = crewConflicts([
      { id: '1', crew_id: 'q1', site_id: 'A', start_date: '2026-12-14', end_date: '2026-12-20' },
      { id: '2', crew_id: 'q1', site_id: 'B', start_date: '2026-12-18', end_date: '2026-12-22' },
      { id: '3', crew_id: 'q1', site_id: 'C', start_date: '2026-12-23', end_date: '2026-12-24' },
    ]);
    assert.deepEqual([...c].sort(), ['1', '2']);
  });
});
