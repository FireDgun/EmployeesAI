"use client";

import { cn } from "@/lib/utils/cn";

interface ScoreGaugeProps {
  score: number;
  label: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function getScoreColor(score: number): string {
  if (score >= 75) return "text-green-600";
  if (score >= 55) return "text-yellow-600";
  return "text-red-600";
}

function getScoreBg(score: number): string {
  if (score >= 75) return "stroke-green-600";
  if (score >= 55) return "stroke-yellow-600";
  return "stroke-red-600";
}

export function ScoreGauge({ score, label, size = "md", className }: ScoreGaugeProps) {
  const sizes = {
    sm: { w: 80, stroke: 6, text: "text-lg", label: "text-xs" },
    md: { w: 120, stroke: 8, text: "text-2xl", label: "text-sm" },
    lg: { w: 160, stroke: 10, text: "text-3xl", label: "text-base" },
  };

  const s = sizes[size];
  const radius = (s.w - s.stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <svg width={s.w} height={s.w} className="-rotate-90">
        <circle
          cx={s.w / 2}
          cy={s.w / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={s.stroke}
          className="text-secondary"
        />
        <circle
          cx={s.w / 2}
          cy={s.w / 2}
          r={radius}
          fill="none"
          strokeWidth={s.stroke}
          strokeDasharray={circumference}
          strokeDashoffset={circumference - progress}
          strokeLinecap="round"
          className={cn("transition-all duration-1000", getScoreBg(score))}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center" style={{ width: s.w, height: s.w }}>
        <span className={cn("font-bold", s.text, getScoreColor(score))}>
          {score}
        </span>
      </div>
      <p className={cn("mt-2 font-medium", s.label)}>{label}</p>
    </div>
  );
}
