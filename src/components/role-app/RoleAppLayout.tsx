import { ReactNode } from 'react';
import { NavLink, Outlet, useNavigate } from '@/lib/router-compat';
import { useAdminAuth, routeForRole } from '@/hooks/useAdminAuth';
import { Loader2, LogOut } from 'lucide-react';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import NotificationsBell from '@/components/role-app/NotificationsBell';
import InstallAppHint from '@/components/role-app/InstallAppHint';

interface NavItem { to: string; label: string; icon: ReactNode; }

interface RoleAppLayoutProps {
  allowedRoles: Array<'commerciale' | 'operaio' | 'ibrido'>;
  navItems: NavItem[];
  title: string;
  /** Mantenuto per compatibilità: tutte le aree hanno ora lo stesso aspetto chiaro. */
  variant?: 'classic' | 'console';
}

const RoleAppLayout = ({ allowedRoles, navItems, title }: RoleAppLayoutProps) => {
  const { user, role, loading, signOut } = useAdminAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!user) { navigate('/admin/login'); return; }
    // If logged in but role doesn't match this app, auto-redirect to the correct one
    if (role && !allowedRoles.includes(role as any)) {
      const t = setTimeout(() => navigate(routeForRole(role)), 1200);
      return () => clearTimeout(t);
    }
    return undefined;
}, [user, role, loading, navigate, allowedRoles]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-op-paper">
        <Loader2 className="w-8 h-8 animate-spin text-op-action" />
      </div>
    );
  }

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login');
  };

  if (!role || !allowedRoles.includes(role as any)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-op-paper p-6">
        <div className="w-full max-w-sm rounded-lg border border-op-line bg-white p-5 text-center space-y-4">
          <div>
            <p className="text-sm text-op-mute">Accesso non disponibile</p>
            <h1 className="text-xl font-semibold text-op-indigo">Questa app non è per il tuo ruolo</h1>
          </div>
          <Button className="w-full" onClick={() => navigate(routeForRole(role))}>
            Vai alla tua area
          </Button>
          <Button variant="outline" className="w-full" onClick={handleSignOut}>
            Esci
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-op-paper">
      <header className="h-14 flex items-center justify-between px-4 shrink-0 bg-white border-b border-op-line">
        <div className="flex min-w-0 items-center gap-2 text-op-indigo">
          <span className="font-heading font-semibold text-[17px] tracking-tight whitespace-nowrap">
            Kalēa<span className="text-[10px] align-top">®</span>
          </span>
          <span className="text-op-mute/50">·</span>
          <span className="truncate text-[14px] text-op-mute">{title}</span>
        </div>
        <div className="flex items-center gap-1 -mr-2 [&_button]:text-op-indigo">
          <NotificationsBell />
          <button
            onClick={handleSignOut}
            className="flex h-11 w-11 items-center justify-center text-op-indigo"
            title="Esci"
            aria-label="Esci"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-auto pb-[104px]">
        <InstallAppHint />
        <Outlet />
      </main>

      {/* Barra in basso sospesa: bianca, voce attiva in azzurro */}
      <nav
        aria-label="Sezioni"
        className="fixed inset-x-3 bottom-3 grid h-[64px] rounded-[26px] border border-op-line bg-white/95 px-1.5 shadow-op-nav backdrop-blur-xl"
        style={{
          gridTemplateColumns: `repeat(${navItems.length}, 1fr)`,
          marginBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        {navItems.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            end
            className={({ isActive }) =>
              `my-1.5 flex flex-col items-center justify-center gap-0.5 rounded-[20px] text-[11px] font-medium transition-colors ${
                isActive ? 'bg-op-soft text-op-action' : 'text-op-mute'
              }`
            }
          >
            <div className="flex h-6 w-6 items-center justify-center">{it.icon}</div>
            <span>{it.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default RoleAppLayout;
