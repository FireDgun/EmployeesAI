"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";

interface Score {
  criterionId: string;
  criterionName: string;
  resumeScore?: number;
  interviewScore?: number;
  referenceScore?: number;
  compositeScore: number;
  confidence: number;
  explanation: string;
}

interface CriteriaBreakdownProps {
  scores: Score[];
  className?: string;
}

function getBarColor(score: number): string {
  if (score >= 75) return "bg-green-500";
  if (score >= 55) return "bg-yellow-500";
  return "bg-red-500";
}

export function CriteriaBreakdown({ scores, className }: CriteriaBreakdownProps) {
  const t = useTranslations("analysis");

  return (
    <div className={cn("space-y-4", className)}>
      {scores.map((score) => (
        <div key={score.criterionId} className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{score.criterionName}</span>
            <span className="text-sm font-bold">{score.compositeScore}</span>
          </div>

          {/* Score bar */}
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div
              className={cn("h-full rounded-full transition-all", getBarColor(score.compositeScore))}
              style={{ width: `${score.compositeScore}%` }}
            />
          </div>

          {/* Sub-scores */}
          <div className="flex gap-4 text-xs text-muted-foreground">
            {score.resumeScore != null && (
              <span>
                {t("resume")}: {score.resumeScore}
              </span>
            )}
            {score.interviewScore != null && (
              <span>
                {t("interview")}: {score.interviewScore}
              </span>
            )}
            {score.referenceScore != null && (
              <span>
                {t("reference")}: {score.referenceScore}
              </span>
            )}
            <span>
              {t("confidence")}: {Math.round(score.confidence * 100)}%
            </span>
          </div>

          <p className="text-xs text-muted-foreground">{score.explanation}</p>
        </div>
      ))}
    </div>
  );
}
