"use client";
// components/BottomNav.tsx

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, Bell, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/",        label: "Home",    icon: Home },
  { href: "/search",  label: "Search",  icon: Search },
  { href: "/trends",  label: "Trends",  icon: TrendingUp },
  { href: "/alerts",  label: "Alerts",  icon: Bell },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-blue-100 safe-bottom shadow-[0_-4px_16px_rgba(10,31,60,0.07)]">
      <div className="flex max-w-2xl mx-auto">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex-1 flex flex-col items-center justify-center py-3 gap-1 transition-colors text-xs font-medium",
                active ? "text-sky" : "text-navy/40 hover:text-navy/70"
              )}
            >
              <div className={cn(
                "p-1.5 rounded-xl transition-colors",
                active ? "bg-mist" : ""
              )}>
                <Icon size={20} strokeWidth={active ? 2.5 : 1.8} />
              </div>
              <span className={cn("text-[10px]", active ? "font-semibold" : "")}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
