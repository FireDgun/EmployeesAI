"use client";

import { use, useState } from "react";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BattleView } from "@/components/candidates/battle-view";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { BarChart3, Check } from "lucide-react";

export default function ComparePage({
  params,
}: {
  params: Promise<{ jobId: string }>;
}) {
  const { jobId } = use(params);
  const t = useTranslations("candidates");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const { data, isLoading } = useQuery({
    queryKey: ["candidates", jobId],
    queryFn: async () => {
      const res = await fetch(`/api/candidates?jobId=${jobId}`);
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  // Fetch full data for selected candidates
  const { data: fullData, isLoading: fullLoading } = useQuery({
    queryKey: ["candidates-compare", selectedIds],
    queryFn: async () => {
      const results = await Promise.all(
        selectedIds.map(async (id) => {
          const res = await fetch(`/api/candidates/${id}`);
          if (!res.ok) throw new Error("Failed");
          const data = await res.json();
          return data.candidate;
        })
      );
      return results;
    },
    enabled: selectedIds.length >= 2,
  });

  if (isLoading) return <LoadingSpinner className="mt-20" />;

  const candidates = data?.candidates || [];

  const toggleCandidate = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 4)
    );
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold flex items-center gap-2">
        <BarChart3 className="h-6 w-6" />
        {t("battle_view")}
      </h1>

      {/* Candidate Selector */}
      <Card>
        <CardHeader>
          <CardTitle>{t("select_candidates")} (2-4)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {candidates.map(
              (c: { _id: string; firstName: string; lastName: string; overallScore?: number }) => {
                const isSelected = selectedIds.includes(c._id);
                return (
                  <Button
                    key={c._id}
                    variant={isSelected ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleCandidate(c._id)}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5 me-1" />}
                    {c.firstName} {c.lastName}
                    {c.overallScore != null && (
                      <span className="ms-1 opacity-70">({c.overallScore})</span>
                    )}
                  </Button>
                );
              }
            )}
          </div>
        </CardContent>
      </Card>

      {/* Battle View */}
      {selectedIds.length >= 2 && (
        <Card>
          <CardContent className="pt-6">
            {fullLoading ? (
              <LoadingSpinner />
            ) : fullData ? (
              <BattleView candidates={fullData} />
            ) : null}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
