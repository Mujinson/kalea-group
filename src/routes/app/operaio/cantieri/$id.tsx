import { createFileRoute } from '@tanstack/react-router';
import OperaioCantiereDetail from '@/pages/role-app/OperaioCantiereDetail';

export const Route = createFileRoute('/app/operaio/cantieri/$id')({
  component: OperaioCantiereDetail,
});
