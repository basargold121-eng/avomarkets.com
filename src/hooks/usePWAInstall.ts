import { useCallback, useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export interface PWAInstallState {
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  justInstalled: boolean;
  install: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
}

const INSTALLED_STORAGE_KEY = 'avo_pwa_installed_v1';

function readInstalledFlag(): boolean {
  try {
    return window.localStorage.getItem(INSTALLED_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeInstalledFlag(installed: boolean): void {
  try {
    if (installed) {
      window.localStorage.setItem(INSTALLED_STORAGE_KEY, '1');
    } else {
      window.localStorage.removeItem(INSTALLED_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in private browsing or restricted iframes.
  }
}

function detectStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const nav = window.navigator as Navigator & { standalone?: boolean };
    if (nav.standalone === true) return true;
    if (
      typeof document !== 'undefined' &&
      document.referrer.startsWith('android-app://')
    ) {
      return true;
    }
    if (typeof window.matchMedia === 'function') {
      const modes = [
        '(display-mode: standalone)',
        '(display-mode: fullscreen)',
        '(display-mode: minimal-ui)',
        '(display-mode: window-controls-overlay)',
      ];
      return modes.some((query) => window.matchMedia(query).matches);
    }
  } catch {
    return false;
  }
  return false;
}

function detectIOSDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent.toLowerCase();
  return (
    /iphone|ipad|ipod/.test(ua) ||
    (ua.includes('macintosh') &&
      typeof document !== 'undefined' &&
      'ontouchend' in document)
  );
}

function detectInitialInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  if (detectStandaloneMode()) {
    writeInstalledFlag(true);
    return true;
  }
  return readInstalledFlag();
}

export function usePWAInstall(): PWAInstallState {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(detectInitialInstalled);
  const [isIOS] = useState<boolean>(detectIOSDevice);
  const [justInstalled, setJustInstalled] = useState(false);

  useEffect(() => {
    let justInstalledTimer: number | undefined;

    const syncInstalledState = () => {
      if (detectStandaloneMode()) {
        writeInstalledFlag(true);
        setIsInstalled(true);
        setDeferredPrompt(null);
      }
    };

    syncInstalledState();

    // Check OS-level related apps API when supported (Chromium/Android).
    const nav = window.navigator as Navigator & {
      getInstalledRelatedApps?: () => Promise<Array<{ platform?: string }>>;
    };
    if (typeof nav.getInstalledRelatedApps === 'function') {
      nav
        .getInstalledRelatedApps()
        .then((apps) => {
          if (Array.isArray(apps) && apps.length > 0) {
            writeInstalledFlag(true);
            setIsInstalled(true);
            setDeferredPrompt(null);
          }
        })
        .catch(() => {
          // Ignore unsupported browser errors.
        });
    }

    const markJustInstalled = () => {
      writeInstalledFlag(true);
      setIsInstalled(true);
      setJustInstalled(true);
      setDeferredPrompt(null);
      if (justInstalledTimer) window.clearTimeout(justInstalledTimer);
      justInstalledTimer = window.setTimeout(() => {
        setJustInstalled(false);
      }, 5000);
    };

    // Chromium only fires beforeinstallprompt when the app is NOT installed.
    // If a user previously installed and later uninstalled it, clear the stale flag.
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      if (detectStandaloneMode()) {
        writeInstalledFlag(true);
        setIsInstalled(true);
        return;
      }
      writeInstalledFlag(false);
      setIsInstalled(false);
      setJustInstalled(false);
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      markJustInstalled();
    };

    const mqlList =
      typeof window.matchMedia === 'function'
        ? [
            window.matchMedia('(display-mode: standalone)'),
            window.matchMedia('(display-mode: fullscreen)'),
            window.matchMedia('(display-mode: minimal-ui)'),
          ]
        : [];

    const handleDisplayChange = () => syncInstalledState();

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    for (const mql of mqlList) {
      if (typeof mql.addEventListener === 'function') {
        mql.addEventListener('change', handleDisplayChange);
      }
    }

    return () => {
      if (justInstalledTimer) window.clearTimeout(justInstalledTimer);
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt
      );
      window.removeEventListener('appinstalled', handleAppInstalled);
      for (const mql of mqlList) {
        if (typeof mql.removeEventListener === 'function') {
          mql.removeEventListener('change', handleDisplayChange);
        }
      }
    };
  }, []);

  const install = useCallback(async () => {
    if (!deferredPrompt) return 'unavailable' as const;
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        writeInstalledFlag(true);
        setIsInstalled(true);
        setJustInstalled(true);
        setDeferredPrompt(null);
        window.setTimeout(() => setJustInstalled(false), 5000);
        return 'accepted' as const;
      }
      // Browser consumes the prompt event after prompt() is called.
      setDeferredPrompt(null);
      return 'dismissed' as const;
    } catch {
      setDeferredPrompt(null);
      return 'unavailable' as const;
    }
  }, [deferredPrompt]);

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    justInstalled,
    install,
  };
}
