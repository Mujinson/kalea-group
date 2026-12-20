import { createFileRoute } from '@tanstack/react-router';
import { Home, Hammer, Users, Wallet, User } from 'lucide-react';
import RoleAppLayout from '@/components/role-app/RoleAppLayout';
import CrmAssistantChat from '@/components/admin/CrmAssistantChat';

const nav = [
  { to: '/app/ibrido', label: 'Oggi', icon: <Home className="w-5 h-5" /> },
  { to: '/app/ibrido/cantieri', label: 'Cantieri', icon: <Hammer className="w-5 h-5" /> },
  { to: '/app/ibrido/lead', label: 'Lead', icon: <Users className="w-5 h-5" /> },
  { to: '/app/ibrido/commissioni', label: 'Commissioni', icon: <Wallet className="w-5 h-5" /> },
  { to: '/app/ibrido/profilo', label: 'Profilo', icon: <User className="w-5 h-5" /> },
];

// Signed-in area: rendered in the browser only (the session lives in the browser).
export const Route = createFileRoute('/app/ibrido')({
  ssr: false,
  component: () => (
    <>
      <RoleAppLayout allowedRoles={['ibrido']} navItems={nav} title="Posatore · Commerciale" />
      <CrmAssistantChat bottomOffset={88} />
    </>
  ),
});
