import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";

import { BackendUnavailableError } from "./lovable-api";

export interface Load<T> {
  data: T | null;
  /** Frase pronta da mostrare quando il caricamento non è riuscito e non c'è niente da far vedere. */
  error: string | null;
  loading: boolean;
  refreshing: boolean;
  reload: () => void;
  refresh: () => void;
  setData: (next: T) => void;
}

/** Carica i dati di una schermata, li rilegge quando si torna sulla schermata e con il gesto di aggiornamento. */
export function useLoad<T>(fetcher: () => Promise<T>, what: string): Load<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const fetchRef = useRef(fetcher);
  fetchRef.current = fetcher;
  const seq = useRef(0);

  const run = useCallback(
    async (mode: "initial" | "silent" | "pull") => {
      const id = ++seq.current;
      if (mode === "initial") setLoading(true);
      if (mode === "pull") setRefreshing(true);
      try {
        const result = await fetchRef.current();
        if (id !== seq.current) return;
        setData(result);
        setError(null);
      } catch (e) {
        if (id !== seq.current) return;
        setError(e instanceof BackendUnavailableError ? "I dati non sono disponibili in questa anteprima." : `Non riesco a caricare ${what}. Controlla la connessione.`);
      } finally {
        if (id === seq.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [what],
  );

  const loaded = useRef(false);
  useFocusEffect(
    useCallback(() => {
      void run(loaded.current ? "silent" : "initial");
      loaded.current = true;
    }, [run]),
  );

  return {
    data,
    error: data ? null : error,
    loading: loading && !data,
    refreshing,
    reload: () => void run("initial"),
    refresh: () => void run("pull"),
    setData,
  };
}
