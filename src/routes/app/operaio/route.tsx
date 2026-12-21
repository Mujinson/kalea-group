import { createFileRoute } from '@tanstack/react-router';
import { Home, Calendar, Hammer, User } from 'lucide-react';
import RoleAppLayout from '@/components/role-app/RoleAppLayout';

const nav = [
  { to: '/app/operaio', label: 'Oggi', icon: <Home className="w-5 h-5" /> },
  { to: '/app/operaio/calendario', label: 'Calendario', icon: <Calendar className="w-5 h-5" /> },
  { to: '/app/operaio/cantieri', label: 'Cantieri', icon: <Hammer className="w-5 h-5" /> },
  { to: '/app/operaio/profilo', label: 'Profilo', icon: <User className="w-5 h-5" /> },
];

// Signed-in area: rendered in the browser only (the session lives in the browser).
export const Route = createFileRoute('/app/operaio')({
  ssr: false,
  component: () => <RoleAppLayout allowedRoles={['operaio']} navItems={nav} title="Posatore" variant="console" />,
});
