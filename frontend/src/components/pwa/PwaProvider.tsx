"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import PwaInstallModal from "./PwaInstallModal";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

interface NavigatorWithRelatedApps extends Navigator {
  standalone?: boolean;
  getInstalledRelatedApps?: () => Promise<Array<{ platform?: string; url?: string }>>;
}

type PwaInstallContextValue = {
  isReady: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  canNativePrompt: boolean;
  isInstalling: boolean;
  triggerInstall: () => Promise<void>;
  triggerHomeAutoOpen: () => void;
  openInstallModal: () => void;
  closeInstallModal: () => void;
};

const PwaInstallContext = createContext<PwaInstallContextValue | null>(null);

function detectStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as NavigatorWithRelatedApps;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: window-controls-overlay)").matches ||
    nav.standalone === true ||
    document.referrer.startsWith("android-app://")
  );
}

function detectIOS(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  const isAppleMobile = /iPad|iPhone|iPod/.test(ua);
  const isIPadOS =
    window.navigator.platform === "MacIntel" &&
    window.navigator.maxTouchPoints > 1;
  return isAppleMobile || isIPadOS;
}

export default function PwaProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isReady, setIsReady] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalling, setIsInstalling] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showManualGuide, setShowManualGuide] = useState(false);

  const hasAutoOpenedHomeRef = useRef(false);

  // Register Service Worker + listen to install events
  useEffect(() => {
    let mounted = true;

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => undefined);
    }

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      if (!mounted) return;
      setDeferredPrompt(event as BeforeInstallPromptEvent);
      setIsInstalled(false);
      setShowManualGuide(false);
    };

    const handleAppInstalled = () => {
      if (!mounted) return;
      setIsInstalled(true);
      setDeferredPrompt(null);
      setIsModalOpen(false);
      setShowManualGuide(false);
    };

    const mediaQuery = window.matchMedia("(display-mode: standalone)");
    const handleDisplayModeChange = (event: MediaQueryListEvent) => {
      if (event.matches && mounted) {
        setIsInstalled(true);
        setIsModalOpen(false);
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    mediaQuery.addEventListener("change", handleDisplayModeChange);

    async function checkInitialState() {
      const ios = detectIOS();
      let installed = detectStandalone();

      if (!installed) {
        const nav = window.navigator as NavigatorWithRelatedApps;
        if (typeof nav.getInstalledRelatedApps === "function") {
          try {
            const related = await nav.getInstalledRelatedApps();
            if (Array.isArray(related) && related.length > 0) {
              installed = true;
            }
          } catch {
            // Ignore browser restrictions on getInstalledRelatedApps
          }
        }
      }

      if (!mounted) return;
      setIsIOS(ios);
      setIsInstalled(installed);
      setIsReady(true);
    }

    checkInitialState();

    return () => {
      mounted = false;
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
      mediaQuery.removeEventListener("change", handleDisplayModeChange);
    };
  }, []);

  const [homeAutoOpenRequested, setHomeAutoOpenRequested] = useState(false);

  const triggerHomeAutoOpen = useCallback(() => {
    setHomeAutoOpenRequested(true);
  }, []);

  // Open home install modal automatically on initial website load when not installed
  useEffect(() => {
    if (
      !homeAutoOpenRequested ||
      !isReady ||
      isInstalled ||
      hasAutoOpenedHomeRef.current
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      hasAutoOpenedHomeRef.current = true;
      setShowManualGuide(false);
      setIsModalOpen(true);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [homeAutoOpenRequested, isReady, isInstalled]);

  const openInstallModal = useCallback(() => {
    if (isInstalled) return;
    setShowManualGuide(false);
    setIsModalOpen(true);
  }, [isInstalled]);

  const closeInstallModal = useCallback(() => {
    setIsModalOpen(false);
    setShowManualGuide(false);
  }, []);

  const triggerInstall = useCallback(async () => {
    if (isInstalled) return;

    if (deferredPrompt) {
      setIsInstalling(true);
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === "accepted") {
          setIsInstalled(true);
          setIsModalOpen(false);
          setShowManualGuide(false);
        }
        setDeferredPrompt(null);
      } catch {
        setShowManualGuide(true);
        setIsModalOpen(true);
      } finally {
        setIsInstalling(false);
      }
      return;
    }

    // Fallback when native beforeinstallprompt is unavailable (e.g., iOS Safari or browser menu)
    setShowManualGuide(true);
    setIsModalOpen(true);
  }, [deferredPrompt, isInstalled]);

  return (
    <PwaInstallContext.Provider
      value={{
        isReady,
        isInstalled,
        isIOS,
        canNativePrompt: Boolean(deferredPrompt),
        isInstalling,
        triggerInstall,
        triggerHomeAutoOpen,
        openInstallModal,
        closeInstallModal,
      }}
    >
      {children}
      <PwaInstallModal
        isOpen={isModalOpen && !isInstalled}
        isIOS={isIOS}
        canNativePrompt={Boolean(deferredPrompt)}
        isInstalling={isInstalling}
        showManualGuide={showManualGuide}
        onInstall={triggerInstall}
        onClose={closeInstallModal}
      />
    </PwaInstallContext.Provider>
  );
}

export function usePwaInstall() {
  const ctx = useContext(PwaInstallContext);
  if (!ctx) {
    throw new Error("usePwaInstall must be used within a PwaProvider");
  }
  return ctx;
}
