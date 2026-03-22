"use client";

import { useTranslations } from "next-intl";
import { AlertTriangle } from "lucide-react";

interface MismatchAlert {
  trait: string;
  employerExpectation: number;
  candidateScore: number;
  gap: number;
  alertMessage: string;
  impactOnOverallScore: number;
}

interface CulturalMismatchAlertProps {
  alerts: MismatchAlert[];
}

export function CulturalMismatchAlert({ alerts }: CulturalMismatchAlertProps) {
  const t = useTranslations("analysis");

  if (!alerts || alerts.length === 0) return null;

  return (
    <div className="rounded-lg border-2 border-red-300 bg-red-50 p-4 space-y-3">
      <h3 className="flex items-center gap-2 font-semibold text-red-800">
        <AlertTriangle className="h-5 w-5" />
        {t("cultural_mismatch")}
      </h3>
      {alerts.map((alert, i) => (
        <div key={i} className="bg-white rounded-md p-3 border border-red-200">
          <p className="font-medium text-red-800">{alert.alertMessage}</p>
          <div className="flex gap-4 mt-2 text-sm text-red-600">
            <span>
              {t("employer_expects")}: {Math.round(alert.employerExpectation * 100)}%
            </span>
            <span>
              {t("candidate_score")}: {Math.round(alert.candidateScore * 100)}%
            </span>
            <span>
              {t("gap")}: {Math.round(alert.gap * 100)}%
            </span>
            <span>
              {t("impact")}: -{alert.impactOnOverallScore} {t("points")}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
