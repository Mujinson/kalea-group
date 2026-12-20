import { useSearchParams } from '@/lib/router-compat';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import CantieriMarginalita from './CantieriMarginalita';
import CantieriBudget from './CantieriBudget';
import CantieriReport from './CantieriReport';

const TABS = ['marginalita', 'budget', 'report'] as const;

/** Economia cantieri: Marginalità, Budget vs Consuntivo e Report in un'unica pagina. */
const EconomiaCantieri = () => {
  const [params, setParams] = useSearchParams();
  const tab = TABS.includes(params.get('tab') as any) ? (params.get('tab') as string) : 'marginalita';
  return (
    <Tabs value={tab} onValueChange={(v) => setParams((p) => { p.set('tab', v); return p; }, { replace: true })} className="space-y-4">
      <div className="overflow-x-auto">
        <TabsList className="bg-white border h-auto inline-flex w-max">
          <TabsTrigger value="marginalita" className="min-h-11 px-4">Marginalità</TabsTrigger>
          <TabsTrigger value="budget" className="min-h-11 px-4">Budget vs Consuntivo</TabsTrigger>
          <TabsTrigger value="report" className="min-h-11 px-4">Report</TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="marginalita"><CantieriMarginalita /></TabsContent>
      <TabsContent value="budget"><CantieriBudget /></TabsContent>
      <TabsContent value="report"><CantieriReport /></TabsContent>
    </Tabs>
  );
};
export default EconomiaCantieri;
