"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { AIProgressIndicator } from "@/components/shared/ai-progress-indicator";
import { Button } from "@/components/ui/button";

interface ResumeUploadProps {
  candidateId: string;
  onUploaded?: () => void;
}

export function ResumeUpload({ candidateId, onUploaded }: ResumeUploadProps) {
  const t = useTranslations("candidates");
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);

  const uploadMutation = useMutation({
    mutationFn: async (selectedFile: File) => {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("candidateId", candidateId);

      const res = await fetch("/api/upload/resume", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Upload failed");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidate", candidateId] });
      onUploaded?.();
    },
  });

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/ai/analyze-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidateId }),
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

  return (
    <div className="space-y-4">
      <FileDropzone
        accept=".pdf,.docx,.txt"
        maxSize={10 * 1024 * 1024}
        onFileSelected={setFile}
        label={t("drag_resume")}
        description={t("supported_formats")}
        disabled={uploadMutation.isPending || analyzeMutation.isPending}
      />

      {file && !uploadMutation.isSuccess && (
        <Button
          onClick={() => uploadMutation.mutate(file)}
          disabled={uploadMutation.isPending}
          className="w-full"
        >
          {uploadMutation.isPending ? t("uploading") : t("upload_resume")}
        </Button>
      )}

      {uploadMutation.isSuccess && !analyzeMutation.isSuccess && (
        <Button
          onClick={() => analyzeMutation.mutate()}
          disabled={analyzeMutation.isPending}
          className="w-full"
        >
          {t("analyze_with_ai")}
        </Button>
      )}

      <AIProgressIndicator
        isProcessing={analyzeMutation.isPending}
        stage={t("analyzing_resume")}
      />

      {uploadMutation.isError && (
        <p className="text-sm text-red-600">{uploadMutation.error.message}</p>
      )}
      {analyzeMutation.isError && (
        <p className="text-sm text-red-600">{analyzeMutation.error.message}</p>
      )}
    </div>
  );
}
