import { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';

const DISMISS_KEY = 'kalea.install-hint.dismissed';

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/** Invito a mettere l'area riservata sulla schermata Home: sparisce una volta installata o chiusa. */
const InstallAppHint = () => {
  const [visible, setVisible] = useState(false);
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const phone = /iphone|ipad|ipod|android/i.test(navigator.userAgent);
    if (standalone || !phone || localStorage.getItem(DISMISS_KEY)) return undefined;
    setIsIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    setVisible(true);

    const onPrompt = (e: Event) => { e.preventDefault(); setPrompt(e as InstallPromptEvent); };
    const onInstalled = () => setVisible(false);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (!visible) return null;

  const dismiss = () => { localStorage.setItem(DISMISS_KEY, '1'); setVisible(false); };
  const install = async () => {
    if (!prompt) return;
    await prompt.prompt();
    const choice = await prompt.userChoice;
    if (choice.outcome === 'accepted') setVisible(false);
  };

  return (
    <section aria-label="Installa l'app" className="mx-4 mt-4 rounded-[24px] border border-op-line bg-op-soft p-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <h2 className="text-[16px] font-semibold text-op-indigo">Metti Kalēa sul telefono</h2>
          {isIos ? (
            <p className="mt-1 text-[14px] leading-snug text-op-mute">
              In Safari tocca <Share className="inline h-4 w-4 -mt-1 text-op-action" aria-label="Condividi" /> e poi
              «Aggiungi alla schermata Home»: avrai l'icona come un'app.
            </p>
          ) : prompt ? (
            <p className="mt-1 text-[14px] leading-snug text-op-mute">Un tocco e avrai l'icona sulla schermata Home, come un'app.</p>
          ) : (
            <p className="mt-1 text-[14px] leading-snug text-op-mute">
              Apri il menu ⋮ del browser e scegli «Aggiungi a schermata Home» (o «Installa app»).
            </p>
          )}
        </div>
        <button onClick={dismiss} aria-label="Chiudi" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-op-mute">
          <X className="h-5 w-5" />
        </button>
      </div>
      {prompt && !isIos && (
        <button
          onClick={install}
          className="mt-3 flex h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-op-action text-[15px] font-medium text-white active:scale-[0.98] transition-transform"
        >
          <Download className="h-5 w-5" /> Installa l'app
        </button>
      )}
    </section>
  );
};

export default InstallAppHint;
