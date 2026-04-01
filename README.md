# Farm Price Tracker PWA

A Nigerian crop price tracking Progressive Web App built with Next.js 14, TypeScript, Tailwind CSS, and IndexedDB.

Real-time floor prices · Market alerts · Offline support · Installable on any phone.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy environment file
cp .env.example .env.local

# 3. Start development server
npm run dev

# 4. Open in browser
# → http://localhost:3000
```

---

## Project Structure

```
farm-price-tracker/
├── app/
│   ├── layout.tsx              # Root layout — fonts, SW registration, nav
│   ├── globals.css             # Tailwind base + custom CSS variables
│   ├── page.tsx                # Home dashboard — price cards + filters
│   ├── search/page.tsx         # Debounced search with URL state
│   ├── alerts/page.tsx         # Push notification alert management
│   ├── trends/page.tsx         # 7-day price chart by crop
│   └── api/prices/route.ts     # Price data API route
│
├── components/
│   ├── BottomNav.tsx           # 4-tab navigation bar
│   ├── InstallPrompt.tsx       # "Add to Home Screen" banner
│   ├── MiniChart.tsx           # Sparkline chart in price cards
│   ├── OfflineBanner.tsx       # Online/offline status banner
│   ├── PriceCard.tsx           # Crop price card with track + share
│   ├── PriceTrendChart.tsx     # Full 7-day recharts line chart
│   ├── RegisterSW.tsx          # Service worker registration
│   └── TrendBadge.tsx          # Up / down / stable badge
│
├── lib/
│   ├── db.ts                   # IndexedDB helpers (prices, prefs, alerts)
│   ├── mockPrices.ts           # 12 Nigerian crops across 13 states
│   └── utils.ts                # cn(), formatNaira(), formatDate(), getPriceStatus()
│
├── types/
│   └── index.ts                # CropPrice, UserPrefs, PriceAlert interfaces
│
├── public/
│   ├── sw.js                   # Service worker (cache-first + push notifications)
│   ├── manifest.json           # PWA install manifest
│   ├── offline.html            # Offline fallback page
│   ├── icons/                  # PWA icons: 72, 96, 128, 192, 512px
│   └── screenshots/            # App Store / PWA install screenshots
│
├── .env.example                # Environment variable template
├── .eslintrc.json              # ESLint config
├── next.config.js              # Security headers + image optimisation
├── tailwind.config.ts          # Blue colour palette + custom animations
└── tsconfig.json               # TypeScript config
```

---

## Colour Palette

The app uses a **deep navy + sky blue** palette throughout:

| Token     | Hex       | Usage                          |
|-----------|-----------|--------------------------------|
| `ocean`   | `#0A1F3C` | Page backgrounds, dark headers |
| `navy`    | `#1A3A6C` | Cards, secondary elements      |
| `sky`     | `#2563EB` | Primary actions, prices        |
| `azure`   | `#60A5FA` | Accents, icons                 |
| `mist`    | `#EFF6FF` | Light backgrounds, hovers      |
| `ember`   | `#E8651A` | Alerts, warnings               |
| `cream`   | `#F8FAFF` | App background                 |

---

## Price Data

The FMARD (`agro-data.gov.ng`) public API is not currently accessible. The app ships with **12 realistic mock crops** across 13 Nigerian states with authentic ₦/kg pricing:

| Crop           | State        | Market              |
|----------------|--------------|---------------------|
| Maize          | Kano         | Dawanau Market      |
| Rice (Local)   | Kebbi        | Birnin Kebbi        |
| Yam            | Benue        | Gboko Market        |
| Cassava        | Oyo          | Bodija Market       |
| Sorghum        | Kaduna       | Kasuwan Barci       |
| Tomatoes       | Plateau      | Jos Main Market     |
| Cowpea (Beans) | Sokoto       | Sokoto Main Market  |
| Groundnut      | Katsina      | Dandume Market      |
| Millet         | Zamfara      | Gusau Market        |
| Plantain       | Cross River  | Calabar Market      |
| Pepper         | Anambra      | Onitsha Market      |
| Cocoyam        | Imo          | Eke Ukwu Owerri     |

Each request adds a small random price drift (±1%) to simulate live market movement.

**To connect a real API:** uncomment the block in `app/api/prices/route.ts` and add your `FMARD_API_KEY` to `.env.local`.

---

## PWA Features

### Service Worker (`public/sw.js`)
- **Cache-first** for app shell and static assets
- **Network-first** for `/api/*` routes with IndexedDB fallback
- **Push notifications** with action buttons (View / Dismiss)
- Auto-cleanup of stale caches on activation

### Offline Flow
```
User opens app
    ↓
fetchPrices() called
    ↓ success                  ↓ network fails
Fetch /api/prices          Load from IndexedDB
    ↓                              ↓
Save to IndexedDB          Show cached prices
    ↓                        + OfflineBanner
Display prices
```

### Install Prompt
The `InstallPrompt` component captures `beforeinstallprompt` and shows a custom banner after 3 seconds. Works on Chrome/Edge on Android and desktop.

---

## Scripts

```bash
npm run dev          # Start dev server at localhost:3000
npm run build        # Production build
npm run start        # Start production server
npm run lint         # ESLint check
npm run type-check   # TypeScript check (no emit)
```

---

## Exercises to Complete

### Exercise 1 — Tracked Crops Page (Easy)
Add a `/tracked` page that filters the home price list to only show crops the user has bookmarked. Read `prefs.trackedCrops` from `getPrefs()` in `lib/db.ts`.

### Exercise 2 — Real API Integration (Intermediate)
Uncomment the API block in `app/api/prices/route.ts`. Handle errors and fall back to mock data. Check the [FMARD portal](https://www.fmard.gov.ng/) for updated endpoint details.

### Exercise 3 — Firebase Push Notifications (Advanced)
1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Fill in `NEXT_PUBLIC_FIREBASE_*` values in `.env.local`
3. Add FCM token saving in `components/RegisterSW.tsx`
4. Wire up the push handler in `public/sw.js` (already scaffolded)

### Exercise 4 — Deploy to Vercel (Important)
PWA features (service worker, install prompt) only work fully on HTTPS:
```bash
npm install -g vercel
vercel --prod
```
Then open on your Android phone → Chrome menu → "Add to Home Screen".

---

## Connecting to AgriBridge

| This project               | AgriBridge equivalent              |
|----------------------------|------------------------------------|
| `lib/db.ts`                | Offline order caching for agents   |
| `public/sw.js`             | AgriBridge offline mode            |
| `components/InstallPrompt` | AgriBridge install banner          |
| `app/api/prices/route.ts`  | AgriBridge price floor API         |
| Push notifications (FCM)   | AgriBridge order status alerts     |
| `useCallback` + IndexedDB  | Every dashboard in AgriBridge      |

---

© 2025 — Built as part of the AgriBridge learning path
