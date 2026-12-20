import { createFileRoute } from '@tanstack/react-router';
import CommercialeLeadDetail from '@/pages/role-app/CommercialeLeadDetail';

export const Route = createFileRoute('/app/ibrido/lead/$id')({
  component: CommercialeLeadDetail,
});
