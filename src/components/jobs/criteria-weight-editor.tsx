"use client";

import { useController, type Control } from "react-hook-form";
import type { JobProfileInput } from "@/lib/validators/job-profile";

interface CriteriaWeightEditorProps {
  control: Control<JobProfileInput>;
  index: number;
}

export function CriteriaWeightEditor({ control, index }: CriteriaWeightEditorProps) {
  const { field } = useController({
    control,
    name: `criteria.${index}.weight`,
  });

  return (
    <div className="flex items-center gap-2 min-w-[120px]">
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={field.value}
        onChange={(e) => field.onChange(parseFloat(e.target.value))}
        className="w-20 h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
      />
      <span className="text-sm font-medium w-10 text-center">
        {Math.round(field.value * 100)}%
      </span>
    </div>
  );
}
