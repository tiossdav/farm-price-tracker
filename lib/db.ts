// lib/db.ts
// IndexedDB helpers using the `idb` library for offline persistence

import { openDB } from "idb";
import type { CropPrice, UserPrefs, PriceAlert } from "@/types";

const DB_NAME = "farm-price-tracker";
const DB_VERSION = 1;

async function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("prices")) {
        db.createObjectStore("prices", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("prefs")) {
        db.createObjectStore("prefs");
      }
      if (!db.objectStoreNames.contains("alerts")) {
        db.createObjectStore("alerts", { keyPath: "id" });
      }
    },
  });
}

// --- Prices ---
export async function savePrices(prices: CropPrice[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction("prices", "readwrite");
  await Promise.all(prices.map((p) => tx.store.put(p)));
  await tx.done;
}

export async function getCachedPrices(): Promise<CropPrice[]> {
  const db = await getDB();
  return db.getAll("prices");
}

// --- Prefs ---
const DEFAULT_PREFS: UserPrefs = {
  trackedCrops: [],
  alertsEnabled: false,
  selectedState: "All States",
};

export async function getPrefs(): Promise<UserPrefs> {
  const db = await getDB();
  const stored = await db.get("prefs", "userPrefs");
  return { ...DEFAULT_PREFS, ...(stored ?? {}) };
}

export async function updatePref<K extends keyof UserPrefs>(
  key: K,
  value: UserPrefs[K]
): Promise<void> {
  const db = await getDB();
  const current = await getPrefs();
  await db.put("prefs", { ...current, [key]: value }, "userPrefs");
}

// --- Alerts ---
export async function getAlerts(): Promise<PriceAlert[]> {
  const db = await getDB();
  return db.getAll("alerts");
}

export async function saveAlert(alert: PriceAlert): Promise<void> {
  const db = await getDB();
  await db.put("alerts", alert);
}

export async function deleteAlert(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("alerts", id);
}
