"use client";

import { use } from "react";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { CandidateTable } from "@/components/candidates/candidate-table";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { Plus, Users } from "lucide-react";

export default function CandidatesListPage({
  params,
}: {
  params: Promise<{ jobId: string }>;
}) {
  const { jobId } = use(params);
  const t = useTranslations("candidates");

  const { data, isLoading } = useQuery({
    queryKey: ["candidates", jobId],
    queryFn: async () => {
      const res = await fetch(`/api/candidates?jobId=${jobId}`);
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  if (isLoading) return <LoadingSpinner className="mt-20" />;

  const candidates = data?.candidates || [];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">
          {t("title")} ({candidates.length})
        </h1>
        <div className="flex gap-2">
          <Link href={`/jobs/${jobId}/candidates/compare`}>
            <Button variant="outline">{t("compare")}</Button>
          </Link>
          <Button>
            <Plus className="h-4 w-4 me-2" />
            {t("add_candidate")}
          </Button>
        </div>
      </div>

      {candidates.length === 0 ? (
        <div className="text-center py-20">
          <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium">{t("no_candidates")}</h3>
        </div>
      ) : (
        <CandidateTable candidates={candidates} jobId={jobId} />
      )}
    </div>
  );
}
