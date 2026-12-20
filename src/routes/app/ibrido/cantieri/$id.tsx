import { createFileRoute } from '@tanstack/react-router';
import OperaioCantiereDetail from '@/pages/role-app/OperaioCantiereDetail';

export const Route = createFileRoute('/app/ibrido/cantieri/$id')({
  component: OperaioCantiereDetail,
});
