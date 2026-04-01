"use client";
// components/RegisterSW.tsx
// Registers the service worker on mount. Must be a Client Component
// because navigator only exists in the browser, not on the server.

import { useEffect } from "react";

export default function RegisterSW() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    const register = async () => {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
        });

        registration.addEventListener("updatefound", () => {
          const newWorker = registration.installing;
          if (!newWorker) return;
          newWorker.addEventListener("statechange", () => {
            if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
              // New version available — could show a toast here
              console.log("[SW] New version available. Refresh to update.");
            }
          });
        });

        console.log("[SW] Registered:", registration.scope);
      } catch (err) {
        console.warn("[SW] Registration failed:", err);
      }
    };

    // Defer registration until after page load for performance
    if (document.readyState === "complete") {
      register();
    } else {
      window.addEventListener("load", register);
      return () => window.removeEventListener("load", register);
    }
  }, []);

  return null; // renders nothing
}
