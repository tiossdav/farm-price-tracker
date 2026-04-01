"use client";
// app/trends/page.tsx

import { useState } from "react";
import dynamic from "next/dynamic";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { MOCK_PRICES } from "@/lib/mockPrices";
import { formatNaira } from "@/lib/utils";
import type { CropPrice } from "@/types";

// Lazy-load heavy chart component
const PriceTrendChart = dynamic(() => import("@/components/PriceTrendChart"), {
  ssr: false,
  loading: () => <div className="h-52 rounded-2xl shimmer" />,
});

export default function TrendsPage() {
  const [selected, setSelected] = useState<CropPrice>(MOCK_PRICES[0]);

  const trendIcon = {
    up:     <TrendingUp size={14} className="text-emerald-500" />,
    down:   <TrendingDown size={14} className="text-red-500" />,
    stable: <Minus size={14} className="text-blue-400" />,
  }[selected.trend];

  const trendColor = {
    up:     "text-emerald-600",
    down:   "text-red-600",
    stable: "text-blue-500",
  }[selected.trend];

  return (
    <main className="max-w-2xl mx-auto px-4 pt-12 pb-6">
      <h1 className="font-display text-xl font-bold text-ocean mb-1">Price Trends</h1>
      <p className="text-sm text-navy/50 mb-5">7-day price history by crop</p>

      {/* Crop selector */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-5 scrollbar-none">
        {MOCK_PRICES.map((p) => (
          <button
            key={p.id}
            onClick={() => setSelected(p)}
            className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
              selected.id === p.id
                ? "bg-sky text-white shadow"
                : "bg-white border border-blue-200 text-navy"
            }`}
          >
            <span>{p.emoji}</span>
            <span className="whitespace-nowrap">{p.crop}</span>
          </button>
        ))}
      </div>

      {/* Main chart card */}
      <div className="bg-white border border-blue-100 rounded-2xl p-4 shadow-sm mb-5">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="font-semibold text-ocean">
              {selected.emoji} {selected.crop}
            </p>
            <p className="text-xs text-navy/50">{selected.market}, {selected.state}</p>
          </div>
          <div className="text-right">
            <p className="font-mono font-bold text-sky text-lg">
              {formatNaira(selected.marketPrice)}<span className="text-xs font-normal text-navy/50">/kg</span>
            </p>
            <span className={`flex items-center gap-1 text-xs font-semibold justify-end ${trendColor}`}>
              {trendIcon}
              {selected.changePercent > 0 ? "+" : ""}{selected.changePercent}%
            </span>
          </div>
        </div>

        <PriceTrendChart price={selected} />

        <div className="mt-3 pt-3 border-t border-blue-50 flex justify-between text-xs text-navy/50">
          <span>Floor: <span className="font-mono text-amber-600 font-medium">{formatNaira(selected.floorPrice)}/kg</span></span>
          <span>Market: <span className="font-mono text-sky font-medium">{formatNaira(selected.marketPrice)}/kg</span></span>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "7-day High", value: Math.max(...selected.history) },
          { label: "7-day Low",  value: Math.min(...selected.history) },
          { label: "7-day Avg",  value: Math.round(selected.history.reduce((a, b) => a + b, 0) / selected.history.length) },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white border border-blue-100 rounded-xl p-3 text-center shadow-sm">
            <p className="font-mono font-bold text-sky text-sm">{formatNaira(value)}</p>
            <p className="text-xs text-navy/50 mt-0.5">{label}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
