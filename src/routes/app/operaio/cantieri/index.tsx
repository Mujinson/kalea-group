import { createFileRoute } from '@tanstack/react-router';
import OperaioSites from '@/pages/role-app/OperaioSites';

export const Route = createFileRoute('/app/operaio/cantieri/')({
  component: OperaioSites,
});
