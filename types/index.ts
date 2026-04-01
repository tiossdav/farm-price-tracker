// types/index.ts

export interface CropPrice {
  id: string;
  crop: string;
  emoji: string;
  state: string;
  market: string;
  marketPrice: number;   // current market price per kg (₦)
  floorPrice: number;    // government minimum floor price per kg (₦)
  trend: "up" | "down" | "stable";
  changePercent: number; // e.g. +3.2 or -1.5
  history: number[];     // last 7 days prices
  updatedAt: string;     // ISO date string
  category: "grains" | "tubers" | "vegetables" | "fruits" | "legumes";
}

export interface UserPrefs {
  trackedCrops: string[];
  alertsEnabled: boolean;
  fcmToken?: string;
  selectedState?: string;
}

export interface PriceAlert {
  id: string;
  cropId: string;
  cropName: string;
  condition: "above" | "below";
  targetPrice: number;
  active: boolean;
  createdAt: string;
}
