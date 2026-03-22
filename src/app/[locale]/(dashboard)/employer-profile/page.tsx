"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DNAQuestionnaire } from "@/components/employer-profile/dna-questionnaire";
import { LoadingSpinner } from "@/components/shared/loading-spinner";

export default function EmployerProfilePage() {
  const t = useTranslations("employer");
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["employer-profile"],
    queryFn: async () => {
      const res = await fetch("/api/employer-profile");
      if (!res.ok) throw new Error("Failed to fetch profile");
      return res.json();
    },
  });

  const analyzeMutation = useMutation({
    mutationFn: async (responses: Record<string, unknown>) => {
      const res = await fetch("/api/ai/analyze-employer-dna", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ responses }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Analysis failed");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employer-profile"] });
      router.push("employer-profile/results");
    },
  });

  if (isLoading) {
    return <LoadingSpinner className="mt-20" text={t("loading")} />;
  }

  const profile = data?.profile;

  // If profile exists and is complete, redirect to results
  if (profile?.isComplete) {
    router.push("employer-profile/results");
    return null;
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">{t("dna_title")}</h1>
        <p className="text-muted-foreground mt-1">{t("dna_description")}</p>
      </div>

      <DNAQuestionnaire
        initialResponses={profile?.responses}
        onSubmit={async (responses) => {
          await analyzeMutation.mutateAsync(responses);
        }}
      />

      {analyzeMutation.isError && (
        <p className="mt-4 text-sm text-red-600 text-center">
          {analyzeMutation.error.message}
        </p>
      )}
    </div>
  );
}
