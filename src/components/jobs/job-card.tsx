"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import { Briefcase, Users, MapPin } from "lucide-react";

interface JobCardProps {
  job: {
    _id: string;
    title: string;
    department?: string;
    location?: string;
    status: string;
    candidateCount?: number;
    criteria?: { name: string }[];
    createdAt: string;
  };
}

const statusVariant: Record<string, "default" | "success" | "secondary" | "warning"> = {
  DRAFT: "secondary",
  OPEN: "success",
  PAUSED: "warning",
  CLOSED: "default",
};

export function JobCard({ job }: JobCardProps) {
  const t = useTranslations("jobs");

  return (
    <Link href={`/jobs/${job._id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <CardTitle className="text-lg">{job.title}</CardTitle>
            <Badge variant={statusVariant[job.status] || "secondary"}>
              {t(`status.${job.status.toLowerCase()}`)}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            {job.department && (
              <span className="flex items-center gap-1">
                <Briefcase className="h-3.5 w-3.5" />
                {job.department}
              </span>
            )}
            {job.location && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {job.location}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {job.candidateCount ?? 0} {t("candidates")}
            </span>
          </div>
          {job.criteria && job.criteria.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {job.criteria.slice(0, 4).map((c) => (
                <Badge key={c.name} variant="outline" className="text-xs">
                  {c.name}
                </Badge>
              ))}
              {job.criteria.length > 4 && (
                <Badge variant="outline" className="text-xs">
                  +{job.criteria.length - 4}
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
