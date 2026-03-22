"use client";

import { use, useState } from "react";
import { useTranslations } from "next-intl";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { AIProgressIndicator } from "@/components/shared/ai-progress-indicator";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { Phone, Plus, Brain, Search } from "lucide-react";

export default function ReferencesPage({
  params,
}: {
  params: Promise<{ jobId: string; candidateId: string }>;
}) {
  const { candidateId } = use(params);
  const t = useTranslations("references");
  const queryClient = useQueryClient();
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    relationship: "",
    company: "",
    phone: "",
    email: "",
  });

  const { data: candidateData, isLoading } = useQuery({
    queryKey: ["candidate", candidateId],
    queryFn: async () => {
      const res = await fetch(`/api/candidates/${candidateId}`);
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const crossReferenceMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/ai/cross-reference", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidateId }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Cross-reference failed");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidate", candidateId] });
    },
  });

  if (isLoading) return <LoadingSpinner className="mt-20" />;

  const candidate = candidateData?.candidate;
  if (!candidate) return <p className="p-6 text-red-600">Not found</p>;

  // Reference questions from interview concerns
  const referenceQuestions = candidate.referenceQuestions || [];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">
          {t("title")} - {candidate.firstName} {candidate.lastName}
        </h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowAddForm(!showAddForm)}>
            <Plus className="h-4 w-4 me-2" />
            {t("add_reference")}
          </Button>
          {candidate.interviewAnalysis && candidate.referenceAnalysis && (
            <Button
              onClick={() => crossReferenceMutation.mutate()}
              disabled={crossReferenceMutation.isPending}
            >
              <Search className="h-4 w-4 me-2" />
              {t("run_cross_reference")}
            </Button>
          )}
        </div>
      </div>

      <AIProgressIndicator
        isProcessing={crossReferenceMutation.isPending}
        stage={t("cross_referencing")}
      />

      {/* Reference Questions from Interview */}
      {referenceQuestions.length > 0 && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-800">
              <Brain className="h-5 w-5" />
              {t("suggested_questions")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {referenceQuestions.map(
                (q: { id: string; question: string; targetConcern: string; source: string }, i: number) => (
                  <div key={q.id || i} className="bg-white rounded-md p-3 border border-yellow-200">
                    <p className="text-sm font-medium">{q.question}</p>
                    <div className="flex gap-2 mt-1">
                      <Badge variant="warning" className="text-xs">
                        {q.source}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {q.targetConcern}
                      </span>
                    </div>
                  </div>
                )
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add Reference Form */}
      {showAddForm && (
        <Card>
          <CardHeader>
            <CardTitle>{t("add_reference")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t("reference_name")}</Label>
                <Input
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, name: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>{t("relationship")}</Label>
                <Input
                  value={formData.relationship}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, relationship: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>{t("company")}</Label>
                <Input
                  value={formData.company}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, company: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>{t("phone")}</Label>
                <Input
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, phone: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="flex justify-end mt-4">
              <Button onClick={() => setShowAddForm(false)} variant="outline" className="me-2">
                {t("cancel")}
              </Button>
              <Button>{t("save_reference")}</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Cross-Reference Results */}
      {candidate.crossReferenceAnalysis && (
        <Card className="border-purple-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5 text-purple-600" />
              {t("cross_reference_results")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium">{t("consistency_score")}:</span>
                <span className="text-xl font-bold">
                  {candidate.crossReferenceAnalysis.consistencyScore}/100
                </span>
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
              <p className="text-sm whitespace-pre-wrap">
                {candidate.crossReferenceAnalysis.summary}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty state */}
      {!showAddForm && !candidate.crossReferenceAnalysis && referenceQuestions.length === 0 && (
        <div className="text-center py-12">
          <Phone className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium">{t("no_references")}</h3>
          <p className="text-muted-foreground mb-4">{t("no_references_description")}</p>
        </div>
      )}
    </div>
  );
}
