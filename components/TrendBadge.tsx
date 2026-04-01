// components/TrendBadge.tsx
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface Props {
  trend: "up" | "down" | "stable";
  changePercent: number;
}

export default function TrendBadge({ trend, changePercent }: Props) {
  const configs = {
    up:     { icon: TrendingUp,    color: "text-emerald-600 bg-emerald-50", label: "Rising" },
    down:   { icon: TrendingDown,  color: "text-red-600 bg-red-50",         label: "Falling" },
    stable: { icon: Minus,         color: "text-blue-600 bg-blue-50",       label: "Stable" },
  };
  const { icon: Icon, color, label } = configs[trend];
  const sign = changePercent > 0 ? "+" : "";

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${color}`}>
      <Icon size={11} />
      {label} {sign}{changePercent}%
    </span>
  );
}
