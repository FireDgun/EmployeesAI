"use client";

import { use } from "react";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScoreGauge } from "@/components/analysis/score-gauge";
import { CriteriaBreakdown } from "@/components/analysis/criteria-breakdown";
import { CulturalMismatchAlert } from "@/components/analysis/cultural-mismatch-alert";
import { RecommendationBadge } from "@/components/analysis/recommendation-badge";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  Search,
} from "lucide-react";

export default function AnalysisPage({
  params,
}: {
  params: Promise<{ jobId: string; candidateId: string }>;
}) {
  const { candidateId } = use(params);
  const t = useTranslations("analysis");

  const { data, isLoading } = useQuery({
    queryKey: ["candidate", candidateId],
    queryFn: async () => {
      const res = await fetch(`/api/candidates/${candidateId}`);
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  if (isLoading) return <LoadingSpinner className="mt-20" />;

  const candidate = data?.candidate;
  if (!candidate) return <p className="p-6 text-red-600">{t("not_found")}</p>;

  const hasScores = candidate.scores?.length > 0;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">
        {t("title")} - {candidate.firstName} {candidate.lastName}
      </h1>

      {/* Top Row: Score + Recommendation */}
      {hasScores && (
        <div className="flex flex-wrap gap-6 items-center">
          <div className="relative">
            <ScoreGauge
              score={candidate.overallScore || 0}
              label={t("overall_score")}
              size="lg"
            />
          </div>
          <div className="relative">
            <ScoreGauge
              score={candidate.matchPercentage || 0}
              label={t("match_percentage")}
              size="lg"
            />
          </div>
          {candidate.recommendation && (
            <RecommendationBadge
              recommendation={candidate.recommendation}
              size="lg"
            />
          )}
        </div>
      )}

      {/* Cultural Mismatch Alerts */}
      <CulturalMismatchAlert alerts={candidate.culturalMismatchAlerts || []} />

      {/* Criteria Breakdown */}
      {hasScores && (
        <Card>
          <CardHeader>
            <CardTitle>{t("criteria_breakdown")}</CardTitle>
          </CardHeader>
          <CardContent>
            <CriteriaBreakdown scores={candidate.scores} />
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Resume Analysis */}
        {candidate.resumeAnalysis && (
          <Card>
            <CardHeader>
              <CardTitle>{t("resume_analysis")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm">{candidate.resumeAnalysis.summary}</p>

              {candidate.resumeAnalysis.strengths?.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-green-700 mb-1">
                    {t("strengths")}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {candidate.resumeAnalysis.strengths.map((s: string, i: number) => (
                      <Badge key={i} variant="success">
                        {s}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {candidate.resumeAnalysis.weaknesses?.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-red-700 mb-1">
                    {t("weaknesses")}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {candidate.resumeAnalysis.weaknesses.map((w: string, i: number) => (
                      <Badge key={i} variant="destructive">
                        {w}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {candidate.resumeAnalysis.identifiedGaps?.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-yellow-700 mb-1">
                    {t("gaps_found")}
                  </p>
                  {candidate.resumeAnalysis.identifiedGaps.map(
                    (gap: { type: string; description: string; severity: string }, i: number) => (
                      <div key={i} className="flex items-start gap-2 text-sm">
                        <Search className="h-3.5 w-3.5 text-yellow-600 mt-0.5 shrink-0" />
                        <span>{gap.description}</span>
                        <Badge variant="warning" className="text-xs shrink-0">
                          {gap.severity}
                        </Badge>
                      </div>
                    )
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Cross-Reference / Liar Detector */}
        {candidate.crossReferenceAnalysis && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                {t("cross_reference")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{t("consistency")}:</span>
                <span className="font-bold">
                  {candidate.crossReferenceAnalysis.consistencyScore}/100
                </span>
              </div>

              {candidate.crossReferenceAnalysis.factualDiscrepancies?.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-red-700 mb-2">
                    {t("factual_discrepancies")}
                  </p>
                  {candidate.crossReferenceAnalysis.factualDiscrepancies.map(
                    (d: { field: string; candidateClaim: string; referenceEvidence: string; severity: string }, i: number) => (
                      <div
                        key={i}
                        className="border border-red-200 rounded-md p-2 mb-2 text-sm"
                      >
                        <div className="flex items-center gap-2">
                          <XCircle className="h-3.5 w-3.5 text-red-600 shrink-0" />
                          <span className="font-medium">{d.field}</span>
                          <Badge variant="destructive" className="text-xs">
                            {d.severity}
                          </Badge>
                        </div>
                        <p className="text-muted-foreground mt-1">
                          {d.candidateClaim} ↔ {d.referenceEvidence}
                        </p>
                      </div>
                    )
                  )}
                </div>
              )}

              {candidate.crossReferenceAnalysis.confirmedStrengths?.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-green-700 mb-1">
                    {t("confirmed_strengths")}
                  </p>
                  {candidate.crossReferenceAnalysis.confirmedStrengths.map(
                    (s: { trait: string }, i: number) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <CheckCircle className="h-3.5 w-3.5 text-green-600 shrink-0" />
                        <span>{s.trait}</span>
                      </div>
                    )
                  )}
                </div>
              )}

              <div className="bg-muted rounded-md p-3 mt-2">
                <p className="text-sm font-medium mb-1">{t("risk_summary")}</p>
                <Badge
                  variant={
                    candidate.crossReferenceAnalysis.riskSummary?.overallRisk === "low"
                      ? "success"
                      : candidate.crossReferenceAnalysis.riskSummary?.overallRisk === "moderate"
                      ? "warning"
                      : "destructive"
                  }
                >
                  {candidate.crossReferenceAnalysis.riskSummary?.overallRisk}
                </Badge>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Summary */}
      {candidate.crossReferenceAnalysis?.summary && (
        <Card>
          <CardHeader>
            <CardTitle>{t("ai_summary")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">
              {candidate.crossReferenceAnalysis.summary}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
