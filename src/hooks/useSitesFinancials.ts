import { useQuery } from '@tanstack/react-query';
import { loadSitesFinancials } from '@/lib/siteFinancials';

export const SITES_FINANCIALS_KEY = ['sites-financials'] as const;

export function useSitesFinancials() {
  return useQuery({ queryKey: SITES_FINANCIALS_KEY, queryFn: () => loadSitesFinancials() });
}
