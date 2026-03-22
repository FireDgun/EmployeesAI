"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";

interface QuestionConfig {
  id: string;
  type: "choice" | "slider" | "text";
  options?: string[];
  min?: number;
  max?: number;
}

interface QuestionStepProps {
  question: QuestionConfig;
  value: string | number | string[] | undefined;
  onChange: (value: string | number | string[]) => void;
}

export function QuestionStep({ question, value, onChange }: QuestionStepProps) {
  const t = useTranslations("employer.questions");

  const questionLabel = t(`${question.id}.label`);
  const questionDescription = t(`${question.id}.description`);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">{questionLabel}</h2>
        <p className="text-muted-foreground mt-1">{questionDescription}</p>
      </div>

      {question.type === "choice" && question.options && (
        <div className="grid gap-3">
          {question.options.map((option) => (
            <Button
              key={option}
              variant={value === option ? "default" : "outline"}
              className="justify-start h-auto py-3 px-4 text-start"
              onClick={() => onChange(option)}
            >
              {t(`${question.id}.options.${option}`)}
            </Button>
          ))}
        </div>
      )}

      {question.type === "slider" && (
        <div className="py-4">
          <Slider
            min={question.min ?? 1}
            max={question.max ?? 10}
            step={1}
            value={(value as number) ?? 5}
            onChange={(e) => onChange(Number(e.target.value))}
            showValue
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-2">
            <span>{t(`${question.id}.low`)}</span>
            <span>{t(`${question.id}.high`)}</span>
          </div>
        </div>
      )}

      {question.type === "text" && (
        <Textarea
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t(`${question.id}.placeholder`)}
          rows={4}
        />
      )}
    </div>
  );
}
