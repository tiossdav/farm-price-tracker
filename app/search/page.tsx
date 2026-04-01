"use client";
// app/search/page.tsx

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import PriceCard from "@/components/PriceCard";
import type { CropPrice } from "@/types";

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQ = searchParams.get("q") ?? "";

  const [query, setQuery] = useState(initialQ);
  const [results, setResults] = useState<CropPrice[]>([]);
  const [loading, setLoading] = useState(false);

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) { setResults([]); return; }
    setLoading(true);
    try {
      const res = await fetch(`/api/prices?q=${encodeURIComponent(q)}`);
      const json = await res.json();
      setResults(json.data ?? []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      doSearch(query);
      if (query) router.replace(`/search?q=${encodeURIComponent(query)}`, { scroll: false });
    }, 300);
    return () => clearTimeout(timer);
  }, [query, doSearch, router]);

  return (
    <main className="max-w-2xl mx-auto px-4 pt-12 pb-6">
      <h1 className="font-display text-xl font-bold text-ocean mb-5">Search Prices</h1>

      {/* Search input */}
      <div className="relative mb-5">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-navy/40" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search crop, state or market…"
          className="w-full pl-11 pr-10 py-3 rounded-2xl border border-blue-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-sky/40 shadow-sm"
        />
        {query && (
          <button
            onClick={() => { setQuery(""); setResults([]); }}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-navy/40 hover:text-ocean"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <div key={i} className="h-28 rounded-2xl shimmer" />)}
        </div>
      ) : results.length > 0 ? (
        <div className="space-y-3">
          <p className="text-xs text-navy/50 font-medium">{results.length} result{results.length !== 1 ? "s" : ""} found</p>
          {results.map((p) => <PriceCard key={p.id} price={p} />)}
        </div>
      ) : query ? (
        <div className="text-center py-16 text-navy/40">
          <p className="text-4xl mb-3">🔍</p>
          <p className="font-semibold">No results for "{query}"</p>
          <p className="text-sm mt-1">Try searching maize, Kano, rice…</p>
        </div>
      ) : (
        <div className="text-center py-16 text-navy/40">
          <p className="text-4xl mb-3">🌾</p>
          <p className="text-sm">Type a crop name, state, or market</p>
        </div>
      )}
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="flex justify-center pt-20"><div className="h-8 w-8 border-2 border-sky border-t-transparent rounded-full animate-spin" /></div>}>
      <SearchContent />
    </Suspense>
  );
}
