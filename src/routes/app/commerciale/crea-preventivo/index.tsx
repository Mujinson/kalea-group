import { createFileRoute } from '@tanstack/react-router';
import CreaPreventivo from '@/components/role-app/MobileQuoteWrapper';

export const Route = createFileRoute('/app/commerciale/crea-preventivo/')({
  component: CreaPreventivo,
});
