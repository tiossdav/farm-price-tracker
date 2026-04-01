"use client";
// components/MiniChart.tsx

import { ResponsiveContainer, LineChart, Line } from "recharts";

interface Props {
  data: number[];
  trend: "up" | "down" | "stable";
}

export default function MiniChart({ data, trend }: Props) {
  const color = trend === "up" ? "#10b981" : trend === "down" ? "#ef4444" : "#60a5fa";
  const chartData = data.map((v, i) => ({ i, v }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={chartData}>
        <Line
          type="monotone"
          dataKey="v"
          stroke={color}
          strokeWidth={1.8}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
