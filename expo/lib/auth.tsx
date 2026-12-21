import type { Session } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

import { getMe, type GetMeOutput } from "./api.gen";
import { BackendUnavailableError } from "./lovable-api";
import { useSession } from "./supabase-auth";

export type Section = "direzione" | "operaio" | "commerciale" | "nessuno";

interface AuthState {
  session: Session | null;
  /** true finché non si sa chi è entrato e quale sezione vede. */
  loading: boolean;
  section: Section | null;
  name: string | null;
  /** "offline" = il profilo non si è caricato; "unavailable" = questa anteprima non ha i dati. */
  problem: "offline" | "unavailable" | null;
  retry: () => void;
}

const AuthContext = createContext<AuthState>({ session: null, loading: true, section: null, name: null, problem: null, retry: () => {} });

const toSection = (role: GetMeOutput["role"]): Section =>
  role === "direzione" || role === "operaio" || role === "commerciale" ? role : "nessuno";

export function AuthProvider({ children }: { children: ReactNode }) {
  const { session, loading: sessionLoading } = useSession();
  const userId = session?.user.id ?? null;
  const [me, setMe] = useState<{ userId: string; section: Section; name: string | null } | null>(null);
  const [problem, setProblem] = useState<AuthState["problem"]>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!userId) {
      setMe(null);
      setProblem(null);
      return;
    }
    let cancelled = false;
    setProblem(null);
    getMe()
      .then((result) => {
        if (!cancelled) setMe({ userId, section: toSection(result.role), name: result.name });
      })
      .catch((error: unknown) => {
        if (!cancelled) setProblem(error instanceof BackendUnavailableError ? "unavailable" : "offline");
      });
    return () => {
      cancelled = true;
    };
  }, [userId, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  const mine = me && me.userId === userId ? me : null;
  const loading = sessionLoading || (userId != null && !mine && !problem);

  return (
    <AuthContext.Provider value={{ session, loading, section: mine?.section ?? null, name: mine?.name ?? null, problem, retry }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  return useContext(AuthContext);
}
