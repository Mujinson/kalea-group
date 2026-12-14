/// <reference types="node" />
import { describe, test } from 'node:test';
import { strict as assert } from 'node:assert';
import { buildSiteFinancials } from './siteFinancials';

const eco: any = { revenue: 12200, netRevenue: 10000, materialsCost: 3000, laborCost: 2600, totalCost: 6000, netTotalCost: 6000, margin: 6200, marginPct: 50.8, plannedExpenses: 0 };

describe('numeri cantiere dalla fonte unica', () => {
  test('venduto principale è il netto; utile e margine sul netto', () => {
    const f = buildSiteFinancials(eco, { sold_net: 10000, sold_vat: 2200, sold_gross: 12200, invoiced_total: 6000, collected_total: 4000 });
    assert.equal(f.sold, 10000);
    assert.equal(f.soldVat, 2200);
    assert.equal(f.margin, 4000);
    assert.equal(f.marginPct, 40);
  });
  test('costi invariati: altre spese = totale - materiali - manodopera', () => {
    const f = buildSiteFinancials(eco, null);
    assert.equal(f.totalCost, 6000);
    assert.equal(f.otherExpenses, 400);
  });
  test('da incassare = totale ivato - incassato', () => {
    const f = buildSiteFinancials(eco, { sold_net: 10000, sold_gross: 12200, invoiced_total: 6000, collected_total: 4000 });
    assert.equal(f.outstanding, 2000);
    assert.equal(f.toCollect, 8200);
  });
});
