"use client";
// components/InstallPrompt.tsx
// Captures the browser's beforeinstallprompt event and shows a custom
// "Add to Home Screen" banner. Only appears on supported browsers
// (Chrome/Edge on Android/Desktop) when the PWA criteria are met.

import { useState, useEffect } from "react";
import { Download, X, Smartphone } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [show, setShow] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    // Don't show if already installed (standalone mode)
    if (window.matchMedia("(display-mode: standalone)").matches) return;

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      // Delay showing banner slightly so it's not the first thing users see
      setTimeout(() => setShow(true), 3000);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    setInstalling(true);
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log("[PWA] Install outcome:", outcome);
    setDeferredPrompt(null);
    setShow(false);
    setInstalling(false);
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 animate-fade-up">
      <div className="bg-ocean text-white rounded-2xl p-4 shadow-2xl flex items-center gap-3">
        <div className="bg-sky/20 rounded-xl p-2.5 flex-shrink-0">
          <Smartphone size={22} className="text-azure" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm">Install Farm Price Tracker</p>
          <p className="text-xs text-azure/80 mt-0.5">Add to home screen for offline access</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={handleInstall}
            disabled={installing}
            className="bg-sky text-white text-xs font-semibold px-3 py-2 rounded-xl flex items-center gap-1.5 active:scale-95 transition-transform disabled:opacity-60"
          >
            <Download size={13} />
            {installing ? "Installing…" : "Install"}
          </button>
          <button
            onClick={() => setShow(false)}
            className="text-azure/60 hover:text-azure p-1"
            aria-label="Dismiss"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
