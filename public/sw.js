// public/sw.js
// Service Worker for Farm Price Tracker PWA
// Handles: app shell caching, offline fallback, push notifications

const CACHE_NAME = "farm-price-tracker-v1";
const OFFLINE_URL = "/offline.html";

// App shell files to cache on install
const APP_SHELL = [
  "/",
  "/search",
  "/trends",
  "/alerts",
  "/offline.html",
  "/manifest.json",
];

// ─── Install ────────────────────────────────────────────────────────────────
// Cache the app shell so the app loads instantly on repeat visits
self.addEventListener("install", (event) => {
  console.log("[SW] Installing…");
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting()) // activate immediately
  );
});

// ─── Activate ───────────────────────────────────────────────────────────────
// Clean up old caches from previous versions
self.addEventListener("activate", (event) => {
  console.log("[SW] Activating…");
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim()) // take control immediately
  );
});

// ─── Fetch ──────────────────────────────────────────────────────────────────
// Strategy:
//   - API routes (/api/*) → Network first, cache as fallback
//   - Everything else     → Cache first, network as fallback
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET and cross-origin requests
  if (request.method !== "GET" || !url.origin.includes(self.location.origin)) return;

  if (url.pathname.startsWith("/api/")) {
    // Network-first for API data
    event.respondWith(networkFirst(request));
  } else {
    // Cache-first for app shell / static assets
    event.respondWith(cacheFirst(request));
  }
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await cache.match(request);
    return cached ?? new Response(JSON.stringify({ error: "Offline", data: [] }), {
      headers: { "Content-Type": "application/json" },
    });
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    // Return offline page for navigation requests
    if (request.mode === "navigate") {
      return caches.match(OFFLINE_URL);
    }
    throw new Error("Offline and no cache available");
  }
}

// ─── Push Notifications ─────────────────────────────────────────────────────
self.addEventListener("push", (event) => {
  const data = event.data?.json() ?? {};
  const title   = data.title   ?? "Farm Price Alert 🌾";
  const body    = data.body    ?? "A crop price has changed.";
  const icon    = data.icon    ?? "/icons/icon-192.png";
  const badge   = data.badge   ?? "/icons/icon-72.png";
  const tag     = data.tag     ?? "price-alert";
  const url     = data.url     ?? "/";

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon,
      badge,
      tag,
      data: { url },
      vibrate: [100, 50, 100],
      actions: [
        { action: "view",    title: "View Price" },
        { action: "dismiss", title: "Dismiss"    },
      ],
    })
  );
});

// Handle notification clicks
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  if (event.action === "dismiss") return;

  const url = event.notification.data?.url ?? "/";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && "focus" in client) {
          client.navigate(url);
          return client.focus();
        }
      }
      return clients.openWindow(url);
    })
  );
});
