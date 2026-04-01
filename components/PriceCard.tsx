"use client";
// components/PriceCard.tsx

import { useState, useEffect } from "react";
import { Bookmark, BookmarkCheck, Share2 } from "lucide-react";
import MiniChart from "./MiniChart";
import TrendBadge from "./TrendBadge";
import { formatNaira, getPriceStatus } from "@/lib/utils";
import { getPrefs, updatePref } from "@/lib/db";
import type { CropPrice } from "@/types";

interface Props { price: CropPrice; }

export default function PriceCard({ price }: Props) {
  const [isTracked, setIsTracked] = useState(false);

  useEffect(() => {
    getPrefs().then((prefs) => {
      setIsTracked(prefs.trackedCrops.includes(price.id));
    });
  }, [price.id]);

  const toggleTrack = async () => {
    const prefs = await getPrefs();
    const next = isTracked
      ? prefs.trackedCrops.filter((id) => id !== price.id)
      : [...prefs.trackedCrops, price.id];
    await updatePref("trackedCrops", next);
    setIsTracked(!isTracked);
  };

  const share = async () => {
    const text = `${price.emoji} ${price.crop} in ${price.state}: ₦${price.marketPrice}/kg (Floor: ₦${price.floorPrice}/kg)`;
    if (navigator.share) {
      await navigator.share({ title: `${price.crop} Price`, text, url: window.location.href });
    } else {
      await navigator.clipboard.writeText(text);
    }
  };

  const status = getPriceStatus(price.marketPrice, price.floorPrice);
  const aboveFloor = price.marketPrice - price.floorPrice;
  const aboveFloorPct = ((aboveFloor / price.floorPrice) * 100).toFixed(1);
  const floorSign = Number(aboveFloorPct) >= 0 ? "+" : "";

  return (
    <div className="bg-white border border-blue-100 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow animate-fade-up">
      <div className="flex items-start gap-3">
        {/* Emoji */}
        <div className="text-3xl mt-0.5 select-none">{price.emoji}</div>

        {/* Main info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-ocean text-sm leading-tight">{price.crop}</h3>
              <p className="text-xs text-navy/50 mt-0.5 truncate">{price.market}, {price.state}</p>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <button onClick={share} className="text-navy/30 hover:text-sky p-1 rounded-lg hover:bg-mist transition-colors">
                <Share2 size={14} />
              </button>
              <button onClick={toggleTrack} className="text-navy/30 hover:text-sky p-1 rounded-lg hover:bg-mist transition-colors">
                {isTracked ? <BookmarkCheck size={14} className="text-sky" /> : <Bookmark size={14} />}
              </button>
            </div>
          </div>

          <div className="flex items-end justify-between mt-2">
            {/* Price block */}
            <div>
              <p className="font-mono font-bold text-sky text-base">
                {formatNaira(price.marketPrice)}
                <span className="text-xs text-navy/40 font-normal">/kg</span>
              </p>
              <p className="text-xs text-navy/50">
                Floor: <span className="font-mono text-amber-600">{formatNaira(price.floorPrice)}</span>
              </p>
            </div>

            {/* Mini chart */}
            <div className="w-20 h-10">
              <MiniChart data={price.history} trend={price.trend} />
            </div>
          </div>
        </div>
      </div>

      {/* Footer badges */}
      <div className="mt-3 pt-3 border-t border-blue-50 flex items-center justify-between">
        <TrendBadge trend={price.trend} changePercent={price.changePercent} />
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${status.color}`}>
          {status.label} ({floorSign}{aboveFloorPct}%)
        </span>
      </div>
    </div>
  );
}
