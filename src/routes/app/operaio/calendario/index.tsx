import { createFileRoute } from '@tanstack/react-router';
import OperaioCalendario from '@/pages/role-app/OperaioCalendario';

export const Route = createFileRoute('/app/operaio/calendario/')({
  component: OperaioCalendario,
});
