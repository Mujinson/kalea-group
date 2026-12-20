import { createFileRoute } from '@tanstack/react-router';
import CreaPreventivo from '@/components/role-app/MobileQuoteWrapper';

export const Route = createFileRoute('/app/ibrido/crea-preventivo/')({
  component: CreaPreventivo,
});
