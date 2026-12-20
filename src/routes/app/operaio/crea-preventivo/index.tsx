import { createFileRoute } from '@tanstack/react-router';
import CreaPreventivo from '@/components/role-app/MobileQuoteWrapper';

export const Route = createFileRoute('/app/operaio/crea-preventivo/')({
  component: CreaPreventivo,
});
