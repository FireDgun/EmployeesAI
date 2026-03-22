"use client";

import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { JobCard } from "@/components/jobs/job-card";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { Plus, Briefcase } from "lucide-react";

export default function JobsPage() {
  const t = useTranslations("jobs");

  const { data, isLoading } = useQuery({
    queryKey: ["jobs"],
    queryFn: async () => {
      const res = await fetch("/api/jobs");
      if (!res.ok) throw new Error("Failed to fetch jobs");
      return res.json();
    },
  });

  if (isLoading) {
    return <LoadingSpinner className="mt-20" />;
  }

  const jobs = data?.jobs || [];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{t("title")}</h1>
          <p className="text-muted-foreground">{t("description")}</p>
        </div>
        <Link href="/jobs/new">
          <Button>
            <Plus className="h-4 w-4 me-2" />
            {t("new_job")}
          </Button>
        </Link>
      </div>

      {jobs.length === 0 ? (
        <div className="text-center py-20">
          <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium">{t("no_jobs")}</h3>
          <p className="text-muted-foreground mb-4">{t("no_jobs_description")}</p>
          <Link href="/jobs/new">
            <Button>
              <Plus className="h-4 w-4 me-2" />
              {t("create_first_job")}
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {jobs.map((job: { _id: string; title: string; department?: string; location?: string; status: string; criteria?: { name: string }[]; createdAt: string }) => (
            <JobCard key={job._id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
}
