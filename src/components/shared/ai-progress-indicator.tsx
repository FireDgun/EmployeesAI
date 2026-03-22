"use client";

import { LoadingSpinner } from "./loading-spinner";
import { cn } from "@/lib/utils/cn";
import { Brain } from "lucide-react";

interface AIProgressIndicatorProps {
  isProcessing: boolean;
  stage?: string;
  className?: string;
}

export function AIProgressIndicator({
  isProcessing,
  stage,
  className,
}: AIProgressIndicatorProps) {
  if (!isProcessing) return null;

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg bg-primary/5 border border-primary/20 p-4",
        className
      )}
    >
      <Brain className="h-5 w-5 text-primary animate-pulse" />
      <div className="flex-1">
        <p className="text-sm font-medium text-primary">AI מעבד...</p>
        {stage && (
          <p className="text-xs text-muted-foreground">{stage}</p>
        )}
      </div>
      <LoadingSpinner size="sm" />
    </div>
  );
}
