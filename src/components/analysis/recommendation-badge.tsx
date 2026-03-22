"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";
import { CheckCircle, AlertTriangle, XCircle } from "lucide-react";

interface RecommendationBadgeProps {
  recommendation: "HIRE" | "BORDERLINE" | "DONT_HIRE";
  size?: "sm" | "lg";
}

const config = {
  HIRE: {
    bg: "bg-green-100 border-green-300",
    text: "text-green-800",
    icon: CheckCircle,
  },
  BORDERLINE: {
    bg: "bg-yellow-100 border-yellow-300",
    text: "text-yellow-800",
    icon: AlertTriangle,
  },
  DONT_HIRE: {
    bg: "bg-red-100 border-red-300",
    text: "text-red-800",
    icon: XCircle,
  },
};

export function RecommendationBadge({
  recommendation,
  size = "sm",
}: RecommendationBadgeProps) {
  const t = useTranslations("analysis");
  const c = config[recommendation];
  const Icon = c.icon;

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-lg border",
        c.bg,
        size === "lg" ? "px-6 py-3" : "px-3 py-1.5"
      )}
    >
      <Icon className={cn("shrink-0", c.text, size === "lg" ? "h-6 w-6" : "h-4 w-4")} />
      <span
        className={cn(
          "font-bold",
          c.text,
          size === "lg" ? "text-xl" : "text-sm"
        )}
      >
        {t(`recommendation.${recommendation.toLowerCase()}`)}
      </span>
    </div>
  );
}
