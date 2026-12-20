import { createFileRoute } from '@tanstack/react-router';
import { Home, Users, FileText, Calendar, User } from 'lucide-react';
import RoleAppLayout from '@/components/role-app/RoleAppLayout';
import CrmAssistantChat from '@/components/admin/CrmAssistantChat';

const nav = [
  { to: '/app/commerciale', label: 'Home', icon: <Home className="w-5 h-5" /> },
  { to: '/app/commerciale/lead', label: 'Lead', icon: <Users className="w-5 h-5" /> },
  { to: '/app/commerciale/preventivi', label: 'Preventivi', icon: <FileText className="w-5 h-5" /> },
  { to: '/app/commerciale/calendario', label: 'Calendario', icon: <Calendar className="w-5 h-5" /> },
  { to: '/app/commerciale/profilo', label: 'Profilo', icon: <User className="w-5 h-5" /> },
];

// Signed-in area: rendered in the browser only (the session lives in the browser).
export const Route = createFileRoute('/app/commerciale')({
  ssr: false,
  component: () => (
    <>
      <RoleAppLayout allowedRoles={['commerciale']} navItems={nav} title="Commerciale" />
      <CrmAssistantChat bottomOffset={88} />
    </>
  ),
});
