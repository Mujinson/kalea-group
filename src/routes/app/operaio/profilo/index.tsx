import { createFileRoute } from '@tanstack/react-router';
import RoleProfile from '@/pages/role-app/RoleProfile';

export const Route = createFileRoute('/app/operaio/profilo/')({
  component: RoleProfile,
});
