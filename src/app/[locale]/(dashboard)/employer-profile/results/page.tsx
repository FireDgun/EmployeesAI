"use client";

import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TraitRadarChart } from "@/components/employer-profile/trait-radar-chart";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { AlertTriangle, Edit, Shield } from "lucide-react";

export default function EmployerProfileResultsPage() {
  const t = useTranslations("employer");
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: ["employer-profile"],
    queryFn: async () => {
      const res = await fetch("/api/employer-profile");
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  if (isLoading) {
    return <LoadingSpinner className="mt-20" />;
  }

  const profile = data?.profile;
  if (!profile?.isComplete) {
    router.push("/employer-profile");
    return null;
  }

  // Build radar chart data from valuesProfile
  const radarData = Object.entries(profile.valuesProfile || {}).map(
    ([trait, value]) => ({
      trait,
      value: Math.round((value as number) * 100),
    })
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t("dna_results")}</h1>
          <p className="text-muted-foreground mt-1">{t("dna_results_description")}</p>
        </div>
        <Button
          variant="outline"
          onClick={() => router.push("/employer-profile")}
        >
          <Edit className="h-4 w-4 me-2" />
          {t("edit_profile")}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>{t("values_profile")}</CardTitle>
          </CardHeader>
          <CardContent>
            <TraitRadarChart data={radarData} />
          </CardContent>
        </Card>

        {/* Summary */}
        <Card>
          <CardHeader>
            <CardTitle>{t("summary")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">
              {profile.summary}
            </p>

            <div className="mt-4 space-y-2">
              <p className="text-sm font-medium">{t("management_style")}:</p>
              <Badge variant="secondary">{profile.managementStyle}</Badge>

              <p className="text-sm font-medium mt-3">{t("communication_style")}:</p>
              <Badge variant="secondary">{profile.communicationStyle}</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Ideal Traits */}
        <Card>
          <CardHeader>
            <CardTitle>{t("ideal_traits")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(profile.idealEmployeeTraits || []).map(
                (trait: { trait: string; importance: number; explanation: string }, i: number) => (
                  <div key={i} className="flex items-start gap-3">
                    <Shield className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium">{trait.trait}</p>
                      <p className="text-xs text-muted-foreground">
                        {trait.explanation}
                      </p>
                    </div>
                    <Badge variant="success" className="shrink-0">
                      {Math.round(trait.importance * 100)}%
                    </Badge>
                  </div>
                )
              )}
            </div>
          </CardContent>
        </Card>

        {/* Deal Breakers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              {t("deal_breakers")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(profile.dealBreakers || []).map(
                (db: { trait: string; minimumScore: number; alertMessage: string }, i: number) => (
                  <div
                    key={i}
                    className="rounded-lg border border-red-200 bg-red-50 p-3"
                  >
                    <p className="text-sm font-medium text-red-800">
                      {db.trait}
                    </p>
                    <p className="text-xs text-red-600 mt-1">
                      {t("minimum_score")}: {Math.round(db.minimumScore * 100)}%
                    </p>
                    <p className="text-xs text-red-600">{db.alertMessage}</p>
                  </div>
                )
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
