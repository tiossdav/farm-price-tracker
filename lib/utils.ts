// lib/utils.ts
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNaira(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function getPriceStatus(marketPrice: number, floorPrice: number) {
  const ratio = marketPrice / floorPrice;
  if (ratio < 1.05) return { label: "At Floor", color: "text-amber-600 bg-amber-50" };
  if (ratio < 1.2)  return { label: "Near Floor", color: "text-blue-600 bg-blue-50" };
  return { label: "Above Floor", color: "text-emerald-600 bg-emerald-50" };
}
