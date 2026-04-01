"use client";
// components/OfflineBanner.tsx
// Shows a dismissible banner when the device loses internet connection.

import { useState, useEffect } from "react";
import { WifiOff, X } from "lucide-react";

export default function OfflineBanner() {
  const [offline, setOffline] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handleOffline = () => { setOffline(true); setDismissed(false); };
    const handleOnline  = () => { setOffline(false); setDismissed(false); };

    // Set initial state
    setOffline(!navigator.onLine);

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online",  handleOnline);
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online",  handleOnline);
    };
  }, []);

  if (!offline || dismissed) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between gap-3 bg-amber-500 text-white px-4 py-2.5 text-sm font-medium shadow-md animate-slide-in">
      <div className="flex items-center gap-2">
        <WifiOff size={15} className="flex-shrink-0" />
        <span>You're offline — showing cached prices</span>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="flex-shrink-0 opacity-80 hover:opacity-100"
        aria-label="Dismiss"
      >
        <X size={16} />
      </button>
    </div>
  );
}
