import { legacyEstimate, money } from './companyProfit';

/**
 * UNA formula per il "Previsto" di un preventivo: venduto NETTO e costo stimato
 * dall'istantanea contabile (quote_data.contabilita.snapshot, o ricostruita come in
 * Profittabilità). Usata da card cantiere, vendite e profittabilità aziendale.
 */
export function quotePlannedNet(q: any): number {
  const net = q?.quote_data?.calc?.prezzoNetto;
  if (net != null && net !== '') return money(net);
  if (q?.total_amount != null && q?.vat_amount != null) return money(Number(q.total_amount) - Number(q.vat_amount));
  return 0;
}

export function quotePlanned(q: any, products: any[] = [], settings: any = null) {
  const sold = quotePlannedNet(q);
  const est = legacyEstimate(q, products, settings);
  const cost = money(est.total);
  const labor = money(est.labor);
  const profit = money(sold - cost);
  return { sold, cost, labor, materialsAndOther: money(cost - labor), profit, marginPct: sold > 0 ? (profit / sold) * 100 : 0, known: !!est.known };
}
