// app/api/prices/route.ts
// Returns crop price data.
// NOTE: The FMARD (agro-data.gov.ng) API is not publicly accessible.
// We use a rich mock dataset that mirrors what the real API would return.
// When a real API becomes available, replace the mock import below.

import { NextResponse } from "next/server";
import { MOCK_PRICES } from "@/lib/mockPrices";
import type { CropPrice } from "@/types";

export const dynamic = "force-dynamic"; // never cache this route

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const state    = searchParams.get("state");
  const category = searchParams.get("category");
  const q        = searchParams.get("q")?.toLowerCase();

  try {
    // ─── Attempt real API (gracefully falls back to mock) ──────────────────
    // Uncomment when a valid API key and endpoint become available:
    //
    // const apiBase = process.env.FMARD_API_BASE_URL;
    // const apiKey  = process.env.FMARD_API_KEY;
    // if (apiBase && apiKey) {
    //   const url = `${apiBase}/prices?state=${state ?? ""}`;
    //   const res = await fetch(url, {
    //     headers: { Authorization: `Bearer ${apiKey}` },
    //     next: { revalidate: 3600 },
    //   });
    //   if (res.ok) {
    //     const data = await res.json();
    //     return NextResponse.json({ data, source: "live" });
    //   }
    // }

    // ─── Simulate network latency for realistic dev experience ─────────────
    await new Promise((r) => setTimeout(r, 200));

    // Add small random drift to prices on each request (simulates live data)
    let prices: CropPrice[] = MOCK_PRICES.map((p) => ({
      ...p,
      marketPrice: Math.round(p.marketPrice * (1 + (Math.random() - 0.5) * 0.02)),
      updatedAt: new Date().toISOString(),
    }));

    // Apply filters
    if (state && state !== "All States") {
      prices = prices.filter((p) => p.state === state);
    }
    if (category) {
      prices = prices.filter((p) => p.category === category);
    }
    if (q) {
      prices = prices.filter(
        (p) =>
          p.crop.toLowerCase().includes(q) ||
          p.state.toLowerCase().includes(q) ||
          p.market.toLowerCase().includes(q)
      );
    }

    return NextResponse.json({
      data: prices,
      source: "mock",
      total: prices.length,
      fetchedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error("[prices/route] Error:", err);
    return NextResponse.json(
      { error: "Failed to fetch prices", data: MOCK_PRICES },
      { status: 500 }
    );
  }
}
