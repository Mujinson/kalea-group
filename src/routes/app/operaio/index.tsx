import { createFileRoute } from '@tanstack/react-router';
import OperaioHome from '@/pages/role-app/OperaioHome';

export const Route = createFileRoute('/app/operaio/')({
  component: OperaioHome,
});
