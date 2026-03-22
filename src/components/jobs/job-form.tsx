"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { CriteriaWeightEditor } from "./criteria-weight-editor";
import { jobProfileSchema, type JobProfileInput } from "@/lib/validators/job-profile";
import { Plus, Trash2 } from "lucide-react";

interface JobFormProps {
  defaultValues?: Partial<JobProfileInput>;
  onSubmit: (data: JobProfileInput) => Promise<void>;
  isSubmitting?: boolean;
}

export function JobForm({ defaultValues, onSubmit, isSubmitting }: JobFormProps) {
  const t = useTranslations("jobs");

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<JobProfileInput>({
    resolver: zodResolver(jobProfileSchema),
    defaultValues: {
      title: "",
      description: "",
      criteria: [
        { name: "", label: "", weight: 0.5, category: "technical" },
      ],
      ...defaultValues,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "criteria",
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="title">{t("title")}</Label>
          <Input id="title" {...register("title")} />
          {errors.title && (
            <p className="text-sm text-red-600">{errors.title.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="department">{t("department")}</Label>
          <Input id="department" {...register("department")} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="location">{t("location")}</Label>
          <Input id="location" {...register("location")} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="employmentType">{t("employment_type")}</Label>
          <Select
            id="employmentType"
            {...register("employmentType")}
            options={[
              { value: "FULL_TIME", label: t("full_time") },
              { value: "PART_TIME", label: t("part_time") },
              { value: "CONTRACT", label: t("contract") },
              { value: "INTERNSHIP", label: t("internship") },
            ]}
            placeholder={t("select_type")}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">{t("description")}</Label>
        <Textarea id="description" {...register("description")} rows={4} />
        {errors.description && (
          <p className="text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="requirements">{t("requirements")}</Label>
        <Textarea id="requirements" {...register("requirements")} rows={3} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="responsibilities">{t("responsibilities")}</Label>
        <Textarea id="responsibilities" {...register("responsibilities")} rows={3} />
      </div>

      {/* Criteria Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label>{t("criteria")}</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              append({ name: "", label: "", weight: 0.5, category: "technical" })
            }
          >
            <Plus className="h-4 w-4 me-1" />
            {t("add_criterion")}
          </Button>
        </div>

        {fields.map((field, index) => (
          <div key={field.id} className="flex items-start gap-3 p-4 border rounded-lg">
            <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <Input
                  placeholder={t("criterion_name")}
                  {...register(`criteria.${index}.name`)}
                />
              </div>
              <div>
                <Input
                  placeholder={t("criterion_label")}
                  {...register(`criteria.${index}.label`)}
                />
              </div>
              <div>
                <Select
                  {...register(`criteria.${index}.category`)}
                  options={[
                    { value: "technical", label: t("technical") },
                    { value: "behavioral", label: t("behavioral") },
                    { value: "cultural", label: t("cultural") },
                    { value: "experience", label: t("experience") },
                  ]}
                />
              </div>
            </div>

            <CriteriaWeightEditor
              control={control}
              index={index}
            />

            {fields.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => remove(index)}
              >
                <Trash2 className="h-4 w-4 text-red-500" />
              </Button>
            )}
          </div>
        ))}

        {errors.criteria && (
          <p className="text-sm text-red-600">{errors.criteria.message}</p>
        )}
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? t("saving") : t("save")}
        </Button>
      </div>
    </form>
  );
}
