/// <reference types="node" />
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { resolveSiteDates } from './planner';

describe('resolveSiteDates', () => {
  it('usa le date previste finché il cantiere è aperto anche se esistono date reali', () => {
    assert.deepEqual(resolveSiteDates({
        status: 'in_corso',
        start_date: '2026-11-30',
        end_date: '2026-12-01',
        planned_start_date: '2026-11-23',
        planned_end_date: '2026-12-10',
      }), { start: '2026-11-23', end: '2026-12-10' });
  });

  it('usa le date reali quando il cantiere è completato', () => {
    assert.deepEqual(resolveSiteDates({
        status: 'completato',
        start_date: '2026-07-20',
        end_date: '2026-10-14',
        planned_start_date: '2026-08-10',
        planned_end_date: '2026-09-30',
      }), { start: '2026-07-20', end: '2026-10-14' });
  });

  it('fa fallback tra previste e reali quando manca una coppia', () => {
    assert.deepEqual(resolveSiteDates({
        status: 'pianificato',
        start_date: '2026-12-01',
        end_date: '2026-12-05',
        planned_start_date: null,
        planned_end_date: null,
      }), { start: '2026-12-01', end: '2026-12-05' });
  });

  it('usa inizio come fine se la fine manca o precede l’inizio', () => {
    assert.deepEqual(resolveSiteDates({
        status: 'in_corso',
        planned_start_date: '2026-12-14',
        planned_end_date: null,
      }), { start: '2026-12-14', end: '2026-12-14' });

    assert.deepEqual(resolveSiteDates({
        status: 'in_corso',
        planned_start_date: '2026-12-14',
        planned_end_date: '2026-12-10',
      }), { start: '2026-12-14', end: '2026-12-14' });
  });
});