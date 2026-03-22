"use client";

import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";

interface TraitData {
  trait: string;
  value: number;
}

interface TraitRadarChartProps {
  data: TraitData[];
  className?: string;
}

export function TraitRadarChart({ data, className }: TraitRadarChartProps) {
  return (
    <div className={className}>
      <ResponsiveContainer width="100%" height={350}>
        <RadarChart data={data}>
          <PolarGrid />
          <PolarAngleAxis dataKey="trait" className="text-xs" />
          <PolarRadiusAxis angle={90} domain={[0, 100]} />
          <Radar
            name="DNA"
            dataKey="value"
            stroke="hsl(var(--primary))"
            fill="hsl(var(--primary))"
            fillOpacity={0.2}
            strokeWidth={2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
