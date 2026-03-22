"use client";

import { use } from "react";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { CandidateTable } from "@/components/candidates/candidate-table";
import { Edit, Plus, Users, BarChart3 } from "lucide-react";

export default function JobDetailPage({
  params,
}: {
  params: Promise<{ jobId: string }>;
}) {
  const { jobId } = use(params);
  const t = useTranslations("jobs");

  const { data: jobData, isLoading: jobLoading } = useQuery({
    queryKey: ["job", jobId],
    queryFn: async () => {
      const res = await fetch(`/api/jobs/${jobId}`);
      if (!res.ok) throw new Error("Failed to fetch job");
      return res.json();
    },
  });

  const { data: candidatesData, isLoading: candidatesLoading } = useQuery({
    queryKey: ["candidates", jobId],
    queryFn: async () => {
      const res = await fetch(`/api/candidates?jobId=${jobId}`);
      if (!res.ok) throw new Error("Failed to fetch candidates");
      return res.json();
    },
    enabled: !!jobId,
  });

  if (jobLoading) {
    return <LoadingSpinner className="mt-20" />;
  }

  const job = jobData?.job;
  if (!job) return <p className="p-6 text-red-600">{t("not_found")}</p>;

  const candidates = candidatesData?.candidates || [];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{job.title}</h1>
          <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
            {job.department && <span>{job.department}</span>}
            {job.location && <span>{job.location}</span>}
            <Badge>{t(`status.${job.status.toLowerCase()}`)}</Badge>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/jobs/${jobId}/candidates/compare`}>
            <Button variant="outline">
              <BarChart3 className="h-4 w-4 me-2" />
              {t("compare")}
            </Button>
          </Link>
          <Link href={`/jobs/${jobId}/edit`}>
            <Button variant="outline">
              <Edit className="h-4 w-4 me-2" />
              {t("edit")}
            </Button>
          </Link>
        </div>
      </div>

      {/* Job Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t("description")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm">{job.description}</p>
            {job.requirements && (
              <div className="mt-4">
                <h4 className="font-medium mb-1">{t("requirements")}</h4>
                <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                  {job.requirements}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("criteria")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(job.criteria || []).map(
                (c: { name: string; label: string; weight: number; category: string }) => (
                  <div key={c.name} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{c.label || c.name}</p>
                      <Badge variant="outline" className="text-xs">
                        {c.category}
                      </Badge>
                    </div>
                    <span className="text-sm font-semibold">
                      {Math.round(c.weight * 100)}%
                    </span>
                  </div>
                )
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Candidates */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              {t("candidates")} ({candidates.length})
            </CardTitle>
            <Link href={`/jobs/${jobId}/candidates/new`}>
              <Button size="sm">
                <Plus className="h-4 w-4 me-1" />
                {t("add_candidate")}
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {candidatesLoading ? (
            <LoadingSpinner />
          ) : candidates.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">
              {t("no_candidates")}
            </p>
          ) : (
            <CandidateTable candidates={candidates} jobId={jobId} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
