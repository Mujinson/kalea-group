import { useEffect } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { Loader2 } from 'lucide-react';
import { useAdminAuth, routeForRole } from '@/hooks/useAdminAuth';

// Indirizzo unico da dare alla squadra (e punto di partenza dell'icona sul telefono):
// porta ognuno alla propria area, oppure all'accesso.
const AppEntry = () => {
  const { user, role, loading } = useAdminAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    void navigate({ to: user ? routeForRole(role) : '/admin/login', replace: true });
  }, [loading, user, role, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-op-paper">
      <Loader2 className="h-8 w-8 animate-spin text-op-action" aria-label="Caricamento" />
    </div>
  );
};

export const Route = createFileRoute('/app/')({
  ssr: false,
  head: () => ({ meta: [{ title: 'Kalēa Suite' }, { name: 'robots', content: 'noindex' }] }),
  component: AppEntry,
});
