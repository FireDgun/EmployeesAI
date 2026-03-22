"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, FileText, Brain } from "lucide-react";

interface Candidate {
  _id: string;
  firstName: string;
  lastName: string;
  email?: string;
  status: string;
  overallScore?: number;
  recommendation?: string;
  matchPercentage?: number;
  createdAt: string;
}

interface CandidateTableProps {
  candidates: Candidate[];
  jobId: string;
}

const statusColors: Record<string, "default" | "secondary" | "success" | "warning" | "destructive"> = {
  NEW: "secondary",
  RESUME_UPLOADED: "secondary",
  RESUME_ANALYZED: "default",
  QUESTIONS_GENERATED: "default",
  INTERVIEW_SCHEDULED: "warning",
  INTERVIEW_COMPLETED: "warning",
  INTERVIEW_ANALYZED: "default",
  REFERENCES_PENDING: "warning",
  REFERENCES_COMPLETED: "default",
  FULLY_ANALYZED: "success",
  DECISION_MADE: "success",
};

const recommendationColors: Record<string, "success" | "warning" | "destructive"> = {
  HIRE: "success",
  BORDERLINE: "warning",
  DONT_HIRE: "destructive",
};

export function CandidateTable({ candidates, jobId }: CandidateTableProps) {
  const t = useTranslations("candidates");

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-start">
            <th className="py-3 px-2 font-medium">{t("name")}</th>
            <th className="py-3 px-2 font-medium">{t("status")}</th>
            <th className="py-3 px-2 font-medium">{t("score")}</th>
            <th className="py-3 px-2 font-medium">{t("match")}</th>
            <th className="py-3 px-2 font-medium">{t("recommendation")}</th>
            <th className="py-3 px-2 font-medium">{t("actions")}</th>
          </tr>
        </thead>
        <tbody>
          {candidates.map((candidate) => (
            <tr key={candidate._id} className="border-b hover:bg-muted/50">
              <td className="py-3 px-2">
                <div>
                  <p className="font-medium">
                    {candidate.firstName} {candidate.lastName}
                  </p>
                  {candidate.email && (
                    <p className="text-xs text-muted-foreground">
                      {candidate.email}
                    </p>
                  )}
                </div>
              </td>
              <td className="py-3 px-2">
                <Badge variant={statusColors[candidate.status] || "secondary"}>
                  {t(`status.${candidate.status.toLowerCase()}`)}
                </Badge>
              </td>
              <td className="py-3 px-2">
                {candidate.overallScore != null ? (
                  <span className="font-semibold">{candidate.overallScore}</span>
                ) : (
                  <span className="text-muted-foreground">-</span>
                )}
              </td>
              <td className="py-3 px-2">
                {candidate.matchPercentage != null ? (
                  <span>{candidate.matchPercentage}%</span>
                ) : (
                  <span className="text-muted-foreground">-</span>
                )}
              </td>
              <td className="py-3 px-2">
                {candidate.recommendation ? (
                  <Badge
                    variant={recommendationColors[candidate.recommendation] || "secondary"}
                  >
                    {t(`recommendation.${candidate.recommendation.toLowerCase()}`)}
                  </Badge>
                ) : (
                  <span className="text-muted-foreground">-</span>
                )}
              </td>
              <td className="py-3 px-2">
                <div className="flex gap-1">
                  <Link href={`/jobs/${jobId}/candidates/${candidate._id}`}>
                    <Button variant="ghost" size="icon" title={t("view")}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href={`/jobs/${jobId}/candidates/${candidate._id}/analysis`}>
                    <Button variant="ghost" size="icon" title={t("analysis")}>
                      <Brain className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href={`/jobs/${jobId}/candidates/${candidate._id}/interview`}>
                    <Button variant="ghost" size="icon" title={t("interview")}>
                      <FileText className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
