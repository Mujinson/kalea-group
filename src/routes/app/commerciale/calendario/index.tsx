import { createFileRoute } from '@tanstack/react-router';
import CommercialeCalendario from '@/pages/role-app/CommercialeCalendario';

export const Route = createFileRoute('/app/commerciale/calendario/')({
  component: CommercialeCalendario,
});
