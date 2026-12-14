/// <reference types="node" />
import { describe, test } from 'node:test';
import { strict as assert } from 'node:assert';
import { buildSiteFinancials } from './siteFinancials';

describe('numeri cantiere dalla fonte unica', () => {
  test('altre spese = costo totale - materiali - manodopera; da incassare = venduto - incassato', () => {
    const eco: any = { revenue: 10000, materialsCost: 3000, laborCost: 2600, totalCost: 6000, margin: 4000, marginPct: 40, plannedExpenses: 0 };
    const f = buildSiteFinancials(eco, { invoiced_total: 6000, collected_total: 4000 });
    assert.equal(f.otherExpenses, 400);
    assert.equal(f.margin, 4000);
    assert.equal(f.outstanding, 2000);
    assert.equal(f.toCollect, 6000);
  });
});
