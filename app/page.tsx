"use client";
// app/page.tsx — Home price dashboard

import { useState, useEffect, useCallback } from "react";
import { RefreshCw, MapPin, TrendingUp, TrendingDown, Minus } from "lucide-react";
import PriceCard from "@/components/PriceCard";
import { savePrices, getCachedPrices } from "@/lib/db";
import { NIGERIAN_STATES } from "@/lib/mockPrices";
import { formatDate } from "@/lib/utils";
import type { CropPrice } from "@/types";

const CATEGORIES = ["All", "grains", "tubers", "vegetables", "legumes", "fruits"] as const;

export default function HomePage() {
  const [prices, setPrices] = useState<CropPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedState, setSelectedState] = useState("All States");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [fetchedAt, setFetchedAt] = useState<string>("");
  const [isOffline, setIsOffline] = useState(false);

  const fetchPrices = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    else setLoading(true);

    const params = new URLSearchParams();
    if (selectedState !== "All States") params.set("state", selectedState);
    if (selectedCategory !== "All") params.set("category", selectedCategory);

    try {
      const res = await fetch(`/api/prices?${params}`);
      if (!res.ok) throw new Error("Network error");
      const json = await res.json();
      setPrices(json.data);
      setFetchedAt(json.fetchedAt);
      setIsOffline(false);
      await savePrices(json.data);
    } catch {
      // Offline fallback
      const cached = await getCachedPrices();
      if (cached.length) {
        setPrices(cached);
        setIsOffline(true);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedState, selectedCategory]);

  useEffect(() => {
    fetchPrices();
  }, [fetchPrices]);

  // Summary stats
  const upCount   = prices.filter((p) => p.trend === "up").length;
  const downCount = prices.filter((p) => p.trend === "down").length;

  return (
    <main className="max-w-2xl mx-auto px-4">
      {/* Header */}
      <div className="bg-ocean text-white rounded-b-3xl px-5 pt-12 pb-6 -mx-4 mb-6 shadow-lg">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight">
              Farm Price Tracker
            </h1>
            <p className="text-azure text-sm mt-1 flex items-center gap-1">
              <MapPin size={13} />
              Nigerian Crop Market Prices
            </p>
          </div>
          <button
            onClick={() => fetchPrices(true)}
            disabled={refreshing}
            className="mt-1 bg-navy rounded-xl p-2.5 active:scale-95 transition-transform"
            aria-label="Refresh prices"
          >
            <RefreshCw
              size={18}
              className={`text-azure ${refreshing ? "animate-spin" : ""}`}
            />
          </button>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3 mt-5">
          <div className="bg-navy/60 rounded-xl p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-emerald-400 font-bold text-lg">
              <TrendingUp size={16} /> {upCount}
            </div>
            <p className="text-xs text-blue-200 mt-0.5">Rising</p>
          </div>
          <div className="bg-navy/60 rounded-xl p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-red-400 font-bold text-lg">
              <TrendingDown size={16} /> {downCount}
            </div>
            <p className="text-xs text-blue-200 mt-0.5">Falling</p>
          </div>
          <div className="bg-navy/60 rounded-xl p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-azure font-bold text-lg">
              <Minus size={16} /> {prices.length - upCount - downCount}
            </div>
            <p className="text-xs text-blue-200 mt-0.5">Stable</p>
          </div>
        </div>

        {fetchedAt && (
          <p className="text-xs text-blue-300 mt-3 text-center">
            {isOffline ? "📴 Offline · Showing cached data" : `Updated ${formatDate(fetchedAt)}`}
          </p>
        )}
      </div>

      {/* Filters */}
      <div className="mb-4 space-y-3">
        {/* State selector */}
        <select
          value={selectedState}
          onChange={(e) => setSelectedState(e.target.value)}
          className="w-full border border-blue-200 rounded-xl px-4 py-2.5 text-sm bg-white text-ocean focus:outline-none focus:ring-2 focus:ring-sky/40"
        >
          {NIGERIAN_STATES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>

        {/* Category pills */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors ${
                selectedCategory === cat
                  ? "bg-sky text-white shadow"
                  : "bg-white border border-blue-200 text-navy hover:bg-mist"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Price cards */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-28 rounded-2xl shimmer" />
          ))}
        </div>
      ) : prices.length === 0 ? (
        <div className="text-center py-16 text-navy/50">
          <p className="text-4xl mb-3">🌾</p>
          <p className="font-semibold">No prices found</p>
          <p className="text-sm mt-1">Try a different state or category</p>
        </div>
      ) : (
        <div className="space-y-3 animate-fade-up">
          {prices.map((price) => (
            <PriceCard key={price.id} price={price} />
          ))}
        </div>
      )}

      <p className="text-center text-xs text-navy/40 mt-8 mb-4">
        Prices are indicative. Verify with local markets.
      </p>
    </main>
  );
}
