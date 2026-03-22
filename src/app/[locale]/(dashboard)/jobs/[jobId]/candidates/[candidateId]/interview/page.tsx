"use client";

import { use, useState } from "react";
import { useTranslations } from "next-intl";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { AIProgressIndicator } from "@/components/shared/ai-progress-indicator";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { MessageSquare, Brain, Mic } from "lucide-react";

export default function InterviewPage({
  params,
}: {
  params: Promise<{ jobId: string; candidateId: string }>;
}) {
  const { candidateId } = use(params);
  const t = useTranslations("interview");
  const queryClient = useQueryClient();
  const [summary, setSummary] = useState("");
  const [notes, setNotes] = useState("");

  const { data: candidateData, isLoading: candidateLoading } = useQuery({
    queryKey: ["candidate", candidateId],
    queryFn: async () => {
      const res = await fetch(`/api/candidates/${candidateId}`);
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const createInterviewMutation = useMutation({
    mutationFn: async () => {
      // Create interview record
      const res = await fetch("/api/candidates/" + candidateId, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "INTERVIEW_COMPLETED",
        }),
      });
      if (!res.ok) throw new Error("Failed to update");
      return res.json();
    },
  });

  const analyzeMutation = useMutation({
    mutationFn: async ({
      interviewId,
    }: {
      interviewId: string;
    }) => {
      const res = await fetch("/api/ai/analyze-interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidateId, interviewId }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Analysis failed");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidate", candidateId] });
    },
  });

  if (candidateLoading) return <LoadingSpinner className="mt-20" />;

  const candidate = candidateData?.candidate;
  if (!candidate) return <p className="p-6 text-red-600">Not found</p>;

  const questions = candidate.interviewQuestions || [];
  const hasAnalysis = !!candidate.interviewAnalysis;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">
        {t("title")} - {candidate.firstName} {candidate.lastName}
      </h1>

      {/* Interview Questions */}
      {questions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              {t("questions")} ({questions.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {questions.map(
                (
                  q: {
                    id: string;
                    question: string;
                    followUp: string;
                    category: string;
                    targetGap?: string;
                    lookFor: string;
                    redFlags: string;
                  },
                  i: number
                ) => (
                  <div key={q.id || i} className="border rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <span className="text-lg font-bold text-primary shrink-0">
                        {i + 1}.
                      </span>
                      <div className="space-y-2">
                        <p className="font-medium">{q.question}</p>
                        <p className="text-sm text-muted-foreground">
                          {t("follow_up")}: {q.followUp}
                        </p>
                        <div className="flex gap-2">
                          <Badge variant="outline">{q.category}</Badge>
                          {q.targetGap && (
                            <Badge variant="warning">{q.targetGap}</Badge>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="bg-green-50 rounded p-2">
                            <span className="font-medium text-green-700">
                              {t("look_for")}:
                            </span>{" "}
                            {q.lookFor}
                          </div>
                          <div className="bg-red-50 rounded p-2">
                            <span className="font-medium text-red-700">
                              {t("red_flags")}:
                            </span>{" "}
                            {q.redFlags}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Interview Summary Input */}
      {!hasAnalysis && (
        <Card>
          <CardHeader>
            <CardTitle>{t("record_interview")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>{t("summary")}</Label>
              <Textarea
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder={t("summary_placeholder")}
                rows={6}
              />
            </div>
            <div className="space-y-2">
              <Label>{t("notes")}</Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t("notes_placeholder")}
                rows={3}
              />
            </div>

            <div className="flex gap-2">
              <Button
                onClick={() => createInterviewMutation.mutate()}
                disabled={!summary || createInterviewMutation.isPending}
              >
                {t("save_interview")}
              </Button>
            </div>

            <AIProgressIndicator
              isProcessing={analyzeMutation.isPending}
              stage={t("analyzing")}
            />
          </CardContent>
        </Card>
      )}

      {/* Interview Analysis Results */}
      {hasAnalysis && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              {t("analysis_results")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm">{candidate.interviewAnalysis.summary}</p>

            {candidate.interviewAnalysis.strengths?.length > 0 && (
              <div>
                <p className="text-sm font-medium text-green-700 mb-2">
                  {t("strengths")}
                </p>
                {candidate.interviewAnalysis.strengths.map(
                  (s: { area: string; evidence: string }, i: number) => (
                    <div key={i} className="mb-2 text-sm">
                      <span className="font-medium">{s.area}:</span>{" "}
                      <span className="text-muted-foreground">{s.evidence}</span>
                    </div>
                  )
                )}
              </div>
            )}

            {candidate.interviewAnalysis.risks?.length > 0 && (
              <div>
                <p className="text-sm font-medium text-red-700 mb-2">
                  {t("risks")}
                </p>
                {candidate.interviewAnalysis.risks.map(
                  (r: { risk: string; severity: string; evidence: string }, i: number) => (
                    <div key={i} className="mb-2 text-sm flex items-start gap-2">
                      <Badge variant="destructive" className="text-xs shrink-0">
                        {r.severity}
                      </Badge>
                      <span>{r.risk}</span>
                    </div>
                  )
                )}
              </div>
            )}

            {candidate.interviewAnalysis.concernsForReferences?.length > 0 && (
              <div className="bg-yellow-50 rounded-lg p-3 border border-yellow-200">
                <p className="text-sm font-medium text-yellow-800 mb-2">
                  {t("concerns_for_references")}
                </p>
                {candidate.interviewAnalysis.concernsForReferences.map(
                  (c: { concern: string; priority: string }, i: number) => (
                    <div key={i} className="flex items-center gap-2 text-sm mb-1">
                      <Badge variant="warning" className="text-xs">
                        {c.priority}
                      </Badge>
                      <span>{c.concern}</span>
                    </div>
                  )
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
