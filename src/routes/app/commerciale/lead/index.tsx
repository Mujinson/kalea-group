import { createFileRoute } from '@tanstack/react-router';
import CommercialeLeads from '@/pages/role-app/CommercialeLeads';

export const Route = createFileRoute('/app/commerciale/lead/')({
  component: CommercialeLeads,
});
