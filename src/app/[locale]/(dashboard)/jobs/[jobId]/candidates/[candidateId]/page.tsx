"use client";

import { use } from "react";
import { useTranslations } from "next-intl";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ResumeUpload } from "@/components/candidates/resume-upload";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { AIProgressIndicator } from "@/components/shared/ai-progress-indicator";
import {
  FileText,
  Brain,
  MessageSquare,
  Phone,
  BarChart3,
  BookOpen,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { useState } from "react";

export default function CandidateDetailPage({
  params,
}: {
  params: Promise<{ jobId: string; candidateId: string }>;
}) {
  const { jobId, candidateId } = use(params);
  const t = useTranslations("candidates");
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("overview");

  const { data, isLoading } = useQuery({
    queryKey: ["candidate", candidateId],
    queryFn: async () => {
      const res = await fetch(`/api/candidates/${candidateId}`);
      if (!res.ok) throw new Error("Failed to fetch candidate");
      return res.json();
    },
  });

  const generateQuestionsMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/ai/generate-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidateId }),
      });
      if (!res.ok) throw new Error("Failed to generate questions");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidate", candidateId] });
    },
  });

  const scoreMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/ai/score-candidate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidateId }),
      });
      if (!res.ok) throw new Error("Failed to score candidate");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidate", candidateId] });
    },
  });

  if (isLoading) return <LoadingSpinner className="mt-20" />;

  const candidate = data?.candidate;
  if (!candidate) return <p className="p-6 text-red-600">{t("not_found")}</p>;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {candidate.firstName} {candidate.lastName}
          </h1>
          <div className="flex items-center gap-3 mt-2">
            <Badge>{t(`status.${candidate.status.toLowerCase()}`)}</Badge>
            {candidate.overallScore != null && (
              <span className="text-lg font-bold">
                {candidate.overallScore}/100
              </span>
            )}
            {candidate.recommendation && (
              <Badge
                variant={
                  candidate.recommendation === "HIRE"
                    ? "success"
                    : candidate.recommendation === "BORDERLINE"
                    ? "warning"
                    : "destructive"
                }
              >
                {t(`recommendation.${candidate.recommendation.toLowerCase()}`)}
              </Badge>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/jobs/${jobId}/candidates/${candidateId}/analysis`}>
            <Button variant="outline">
              <BarChart3 className="h-4 w-4 me-2" />
              {t("full_analysis")}
            </Button>
          </Link>
          {candidate.status === "FULLY_ANALYZED" && (
            <Link href={`/jobs/${jobId}/candidates/${candidateId}/onboarding`}>
              <Button variant="outline">
                <BookOpen className="h-4 w-4 me-2" />
                {t("onboarding")}
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Flags */}
      {candidate.flags?.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-red-800">
              <AlertTriangle className="h-5 w-5" />
              {t("flags")} ({candidate.flags.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {candidate.flags.map(
                (flag: { type: string; title: string; description: string; source: string; severity: string }, i: number) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 text-sm"
                  >
                    {flag.type === "RED_FLAG" ? (
                      <XCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-yellow-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <span className="font-medium">{flag.title}</span>
                      <span className="text-muted-foreground"> - {flag.description}</span>
                    </div>
                  </div>
                )
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">
            <FileText className="h-4 w-4 me-1" />
            {t("overview")}
          </TabsTrigger>
          <TabsTrigger value="interview">
            <MessageSquare className="h-4 w-4 me-1" />
            {t("interview")}
          </TabsTrigger>
          <TabsTrigger value="references">
            <Phone className="h-4 w-4 me-1" />
            {t("references")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Resume Section */}
            <Card>
              <CardHeader>
                <CardTitle>{t("resume")}</CardTitle>
              </CardHeader>
              <CardContent>
                {!candidate.resumeFileUrl ? (
                  <ResumeUpload candidateId={candidateId} />
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="text-sm">{candidate.resumeFileName}</span>
                    </div>
                    {candidate.resumeAnalysis && (
                      <div>
                        <p className="text-sm font-medium mb-1">{t("ai_summary")}</p>
                        <p className="text-sm text-muted-foreground">
                          {candidate.resumeAnalysis.summary}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* AI Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  {t("ai_actions")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {candidate.resumeAnalysis && !candidate.interviewQuestions && (
                  <Button
                    onClick={() => generateQuestionsMutation.mutate()}
                    disabled={generateQuestionsMutation.isPending}
                    className="w-full"
                  >
                    {t("generate_questions")}
                  </Button>
                )}

                {candidate.interviewQuestions && (
                  <div className="flex items-center gap-2 text-sm text-green-600">
                    <CheckCircle className="h-4 w-4" />
                    {t("questions_ready")} ({candidate.interviewQuestions.length})
                  </div>
                )}

                {candidate.interviewAnalysis &&
                  candidate.referenceAnalysis &&
                  !candidate.overallScore && (
                    <Button
                      onClick={() => scoreMutation.mutate()}
                      disabled={scoreMutation.isPending}
                      className="w-full"
                    >
                      {t("calculate_score")}
                    </Button>
                  )}

                <AIProgressIndicator
                  isProcessing={
                    generateQuestionsMutation.isPending || scoreMutation.isPending
                  }
                  stage={
                    generateQuestionsMutation.isPending
                      ? t("generating_questions")
                      : t("calculating_score")
                  }
                />
              </CardContent>
            </Card>

            {/* Interview Questions Preview */}
            {candidate.interviewQuestions?.length > 0 && (
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>{t("interview_questions")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {candidate.interviewQuestions.slice(0, 5).map(
                      (q: { id: string; question: string; category: string; rationale: string; targetGap?: string }, i: number) => (
                        <div key={q.id || i} className="border-b pb-3 last:border-0">
                          <div className="flex items-start gap-2">
                            <span className="text-lg font-bold text-primary">
                              {i + 1}.
                            </span>
                            <div>
                              <p className="font-medium">{q.question}</p>
                              <div className="flex gap-2 mt-1">
                                <Badge variant="outline" className="text-xs">
                                  {q.category}
                                </Badge>
                                {q.targetGap && (
                                  <Badge variant="warning" className="text-xs">
                                    {q.targetGap}
                                  </Badge>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground mt-1">
                                {q.rationale}
                              </p>
                            </div>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="interview">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <Link href={`/jobs/${jobId}/candidates/${candidateId}/interview`}>
                  <Button>{t("manage_interview")}</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="references">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <Phone className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <Link href={`/jobs/${jobId}/candidates/${candidateId}/references`}>
                  <Button>{t("manage_references")}</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
