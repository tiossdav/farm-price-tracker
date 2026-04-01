"use client";
// components/PriceTrendChart.tsx

import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  Tooltip, ReferenceLine, CartesianGrid,
} from "recharts";
import { formatNaira } from "@/lib/utils";
import type { CropPrice } from "@/types";

const DAYS = ["7d ago", "6d ago", "5d ago", "4d ago", "3d ago", "Yesterday", "Today"];

interface Props { price: CropPrice; }

export default function PriceTrendChart({ price }: Props) {
  const data = price.history.map((v, i) => ({ day: DAYS[i], price: v }));

  return (
    <div className="h-52">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#EFF6FF" />
          <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#1A3A6C99" }} tickLine={false} axisLine={false} />
          <YAxis
            tick={{ fontSize: 10, fill: "#1A3A6C99" }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `₦${v}`}
            domain={["auto", "auto"]}
          />
          <Tooltip
            formatter={(v: number) => [formatNaira(v), "Market Price"]}
            contentStyle={{ fontSize: 12, borderRadius: 10, border: "1px solid #DBEAFE", color: "#0A1F3C" }}
          />
          <ReferenceLine
            y={price.floorPrice}
            stroke="#F59E0B"
            strokeDasharray="5 3"
            label={{ value: "Floor", position: "insideTopLeft", fontSize: 10, fill: "#F59E0B" }}
          />
          <Line
            type="monotone"
            dataKey="price"
            stroke="#2563EB"
            strokeWidth={2.5}
            dot={{ r: 3, fill: "#2563EB", strokeWidth: 0 }}
            activeDot={{ r: 5, fill: "#2563EB" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
