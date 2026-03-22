"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { JobForm } from "@/components/jobs/job-form";
import type { JobProfileInput } from "@/lib/validators/job-profile";

export default function NewJobPage() {
  const t = useTranslations("jobs");
  const router = useRouter();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (data: JobProfileInput) => {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to create job");
      }
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      router.push(`/jobs/${data.job._id}`);
    },
  });

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>{t("new_job")}</CardTitle>
        </CardHeader>
        <CardContent>
          <JobForm
            onSubmit={async (data) => {
              await mutation.mutateAsync(data);
            }}
            isSubmitting={mutation.isPending}
          />
          {mutation.isError && (
            <p className="mt-4 text-sm text-red-600">{mutation.error.message}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
