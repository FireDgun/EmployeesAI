"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { QuestionStep } from "./question-step";
import { AIProgressIndicator } from "@/components/shared/ai-progress-indicator";

const QUESTIONS = [
  {
    id: "management_style",
    type: "choice" as const,
    options: ["directive", "coaching", "collaborative", "delegative"],
  },
  {
    id: "communication_preference",
    type: "choice" as const,
    options: ["formal", "informal", "mixed"],
  },
  {
    id: "decision_making",
    type: "choice" as const,
    options: ["top_down", "consensus", "data_driven", "intuitive"],
  },
  {
    id: "work_pace",
    type: "slider" as const,
    min: 1,
    max: 10,
  },
  {
    id: "innovation_vs_stability",
    type: "slider" as const,
    min: 1,
    max: 10,
  },
  {
    id: "autonomy_level",
    type: "slider" as const,
    min: 1,
    max: 10,
  },
  {
    id: "pressure_tolerance",
    type: "slider" as const,
    min: 1,
    max: 10,
  },
  {
    id: "team_size",
    type: "choice" as const,
    options: ["small_2_5", "medium_6_15", "large_16_plus"],
  },
  {
    id: "ideal_traits",
    type: "text" as const,
  },
  {
    id: "red_flags",
    type: "text" as const,
  },
  {
    id: "company_values",
    type: "text" as const,
  },
  {
    id: "growth_opportunities",
    type: "text" as const,
  },
];

interface DNAQuestionnaireProps {
  initialResponses?: Record<string, string | number | string[]>;
  onSubmit: (responses: Record<string, string | number | string[]>) => Promise<void>;
}

export function DNAQuestionnaire({
  initialResponses,
  onSubmit,
}: DNAQuestionnaireProps) {
  const t = useTranslations("employer");
  const [step, setStep] = useState(0);
  const [responses, setResponses] = useState<Record<string, string | number | string[]>>(
    initialResponses || {}
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentQuestion = QUESTIONS[step];
  const isLastStep = step === QUESTIONS.length - 1;
  const progress = ((step + 1) / QUESTIONS.length) * 100;

  const handleAnswer = (value: string | number | string[]) => {
    setResponses((prev) => ({ ...prev, [currentQuestion.id]: value }));
  };

  const handleNext = () => {
    if (isLastStep) {
      handleSubmit();
    } else {
      setStep((s) => s + 1);
    }
  };

  const handleBack = () => {
    setStep((s) => Math.max(0, s - 1));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onSubmit(responses);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-muted-foreground mb-2">
          <span>
            {t("question")} {step + 1} {t("of")} {QUESTIONS.length}
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-2 bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <AIProgressIndicator
        isProcessing={isSubmitting}
        stage={t("analyzing_dna")}
      />

      {!isSubmitting && (
        <>
          <QuestionStep
            question={currentQuestion}
            value={responses[currentQuestion.id]}
            onChange={handleAnswer}
          />

          <div className="flex justify-between mt-8">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={step === 0}
            >
              {t("back")}
            </Button>
            <Button
              onClick={handleNext}
              disabled={responses[currentQuestion.id] === undefined}
            >
              {isLastStep ? t("submit_and_analyze") : t("next")}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
