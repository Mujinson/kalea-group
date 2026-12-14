/// <reference types="node" />
import { describe, test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { buildSiteFinancials, groupFinancials, sumFinancials, type SiteFinancials } from './siteFinancials';
import { quotePlanned } from './quotePlanned';

const mk = (siteId: string, customerId: string, saleId: string | null, revenue: number, net: number, cost: number): SiteFinancials => ({
  siteId, customerId, saleId, quoteId: null,
  ...buildSiteFinancials({ revenue, netRevenue: net, materialsCost: cost, laborCost: 0, totalCost: cost, netTotalCost: cost, plannedExpenses: 0 } as any,
    { sold_net: net, sold_gross: revenue, sold_vat: revenue - net, invoiced_total: 0, collected_total: 0 }),
});

describe('coerenza numeri in tutto il CRM', () => {
  const fin = new Map([
    ['a', mk('a', 'c1', 's1', 1220, 1000, 400)],
    ['b', mk('b', 'c1', null, 2440, 2000, 2100)],
    ['c', mk('c', 'c2', 's2', 1100, 1000, 300)],
  ]);
  test('scheda cliente = somma esatta dei cantieri del cliente', () => {
    const c1 = groupFinancials(fin, 'customerId').get('c1')!;
    assert.equal(c1.sold, 3000);
    assert.equal(c1.margin, fin.get('a')!.margin + fin.get('b')!.margin);
    assert.equal(c1.margin, 500);
  });
  test('vendita = cantiere collegato; totale dashboard = somma di tutti i cantieri', () => {
    assert.equal(groupFinancials(fin, 'saleId').get('s2')!.margin, fin.get('c')!.margin);
    assert.equal(sumFinancials(fin.values()).margin, 1200);
  });
  test('Previsto del preventivo: netto meno costo dell istantanea contabile', () => {
    const p = quotePlanned({ total_amount: 1220, vat_amount: 220, quote_data: { contabilita: { snapshot: { total: 700, labor: 200, known: true } } } });
    assert.equal(p.sold, 1000); assert.equal(p.profit, 300); assert.equal(p.labor, 200);
  });
  test('nessuna pagina ricalcola i numeri cantiere per conto suo', () => {
    const offenders: string[] = [];
    const walk = (d: string) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else if (/\.tsx?$/.test(n) && !n.includes('.test.')) {
      const src = readFileSync(p, 'utf8');
      if (src.includes('computeAllSitesEconomics(') && !p.endsWith('siteFinancials.ts') && !p.endsWith('siteEconomics.ts')) offenders.push(p);
    } } };
    walk(join((globalThis as any).process.cwd(), 'src'));
    assert.deepEqual(offenders, []);
  });
});
