"use client";

import { use } from "react";
import { useTranslations } from "next-intl";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AIProgressIndicator } from "@/components/shared/ai-progress-indicator";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import {
  BookOpen,
  Brain,
  AlertTriangle,
  Lightbulb,
  Calendar,
  Target,
  Shield,
} from "lucide-react";

export default function OnboardingPage({
  params,
}: {
  params: Promise<{ jobId: string; candidateId: string }>;
}) {
  const { candidateId } = use(params);
  const t = useTranslations("onboarding");
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["candidate", candidateId],
    queryFn: async () => {
      const res = await fetch(`/api/candidates/${candidateId}`);
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/ai/generate-onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidateId }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Generation failed");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidate", candidateId] });
    },
  });

  if (isLoading) return <LoadingSpinner className="mt-20" />;

  const candidate = data?.candidate;
  if (!candidate) return <p className="p-6 text-red-600">Not found</p>;

  const plan = candidate.onboardingPlan;

  if (!plan) {
    return (
      <div className="p-6">
        <div className="text-center py-20">
          <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-bold mb-2">{t("no_plan")}</h2>
          <p className="text-muted-foreground mb-6">{t("no_plan_description")}</p>
          <Button
            onClick={() => generateMutation.mutate()}
            disabled={generateMutation.isPending}
          >
            <Brain className="h-4 w-4 me-2" />
            {t("generate")}
          </Button>
          <AIProgressIndicator
            isProcessing={generateMutation.isPending}
            stage={t("generating")}
            className="mt-4 max-w-md mx-auto"
          />
        </div>
      </div>
    );
  }

  const coaching = plan.managerCoaching;

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">
        {t("title")} - {candidate.firstName} {candidate.lastName}
      </h1>

      {/* Manager Coaching Section */}
      {coaching && (
        <Card className="border-primary/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary">
              <Brain className="h-5 w-5" />
              {t("manager_coaching")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Personality Profile */}
            <div className="bg-primary/5 rounded-lg p-4">
              <h4 className="font-medium mb-1">{t("personality_profile")}</h4>
              <p className="text-sm">{coaching.candidatePersonalityProfile}</p>
            </div>

            {/* How to Start */}
            <div>
              <h4 className="font-medium flex items-center gap-2 mb-2">
                <Lightbulb className="h-4 w-4 text-yellow-500" />
                {t("how_to_start")}
              </h4>
              <p className="text-sm">{coaching.howToStart}</p>
            </div>

            {/* Warnings */}
            {coaching.warnings?.length > 0 && (
              <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                <h4 className="font-medium text-red-800 flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-4 w-4" />
                  {t("warnings")}
                </h4>
                <ul className="space-y-1">
                  {coaching.warnings.map((w: string, i: number) => (
                    <li key={i} className="text-sm text-red-700 flex items-start gap-2">
                      <span className="shrink-0">•</span>
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Management Tips */}
            {coaching.managementTips?.length > 0 && (
              <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                <h4 className="font-medium text-green-800 flex items-center gap-2 mb-2">
                  <Target className="h-4 w-4" />
                  {t("management_tips")}
                </h4>
                <ul className="space-y-1">
                  {coaching.managementTips.map((tip: string, i: number) => (
                    <li key={i} className="text-sm text-green-700 flex items-start gap-2">
                      <span className="shrink-0">•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Soft Skills Mitigation */}
            {coaching.softSkillsMitigation?.length > 0 && (
              <div>
                <h4 className="font-medium flex items-center gap-2 mb-3">
                  <Shield className="h-4 w-4 text-blue-500" />
                  {t("weakness_mitigation")}
                </h4>
                {coaching.softSkillsMitigation.map(
                  (
                    m: {
                      weakness: string;
                      source: string;
                      mitigationStrategy: string;
                      avoidScenarios: string[];
                      progressIndicators: string[];
                    },
                    i: number
                  ) => (
                    <Card key={i} className="mb-3">
                      <CardContent className="pt-4 space-y-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="destructive">{m.weakness}</Badge>
                          <span className="text-xs text-muted-foreground">
                            ({m.source})
                          </span>
                        </div>
                        <p className="text-sm">
                          <span className="font-medium">{t("strategy")}:</span>{" "}
                          {m.mitigationStrategy}
                        </p>
                        {m.avoidScenarios?.length > 0 && (
                          <div>
                            <span className="text-sm font-medium text-red-700">
                              {t("avoid")}:
                            </span>
                            <ul className="mt-1 space-y-1">
                              {m.avoidScenarios.map((s: string, j: number) => (
                                <li key={j} className="text-xs text-red-600 flex gap-1">
                                  <span>⚠</span> {s}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {m.progressIndicators?.length > 0 && (
                          <div>
                            <span className="text-sm font-medium text-green-700">
                              {t("progress_indicators")}:
                            </span>
                            <ul className="mt-1 space-y-1">
                              {m.progressIndicators.map((p: string, j: number) => (
                                <li key={j} className="text-xs text-green-600 flex gap-1">
                                  <span>✓</span> {p}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* 7-Day Plan */}
      {plan.days?.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              {t("day_plan")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {plan.days.map(
                (
                  day: {
                    day: number;
                    title: string;
                    activities: string[];
                    focusAreas: string[];
                    managerTips: string[];
                    milestone?: string;
                  },
                  i: number
                ) => (
                  <div key={i} className="border rounded-lg p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center text-sm font-bold">
                        {day.day}
                      </div>
                      <h4 className="font-medium">{day.title}</h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                      <div>
                        <p className="font-medium text-xs text-muted-foreground mb-1">
                          {t("activities")}
                        </p>
                        <ul className="space-y-0.5">
                          {day.activities.map((a: string, j: number) => (
                            <li key={j}>• {a}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-medium text-xs text-muted-foreground mb-1">
                          {t("focus_areas")}
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {day.focusAreas.map((f: string, j: number) => (
                            <Badge key={j} variant="outline" className="text-xs">
                              {f}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="font-medium text-xs text-muted-foreground mb-1">
                          {t("manager_tips")}
                        </p>
                        <ul className="space-y-0.5 text-xs">
                          {day.managerTips.map((tip: string, j: number) => (
                            <li key={j}>💡 {tip}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {day.milestone && (
                      <div className="mt-2 bg-primary/5 rounded p-2 text-sm">
                        <span className="font-medium">🎯 {t("milestone")}:</span>{" "}
                        {day.milestone}
                      </div>
                    )}
                  </div>
                )
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
