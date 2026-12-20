import { createFileRoute } from '@tanstack/react-router';
import CommercialeHome from '@/pages/role-app/CommercialeHome';

export const Route = createFileRoute('/app/commerciale/')({
  component: CommercialeHome,
});
