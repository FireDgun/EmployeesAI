"use client";

import { useTranslations } from "next-intl";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";

const COLORS = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b"];

interface Candidate {
  _id: string;
  firstName: string;
  lastName: string;
  scores: {
    criterionName: string;
    compositeScore: number;
  }[];
  overallScore?: number;
  matchPercentage?: number;
  recommendation?: string;
  flags?: { type: string }[];
}

interface BattleViewProps {
  candidates: Candidate[];
}

export function BattleView({ candidates }: BattleViewProps) {
  const t = useTranslations("candidates");

  if (candidates.length < 2) {
    return <p className="text-muted-foreground">{t("select_at_least_two")}</p>;
  }

  // Build radar data from all candidates' scores
  const allCriteria = new Set<string>();
  candidates.forEach((c) => {
    c.scores?.forEach((s) => allCriteria.add(s.criterionName));
  });

  const radarData = Array.from(allCriteria).map((criterion) => {
    const point: Record<string, string | number> = { criterion };
    candidates.forEach((c, i) => {
      const score = c.scores?.find((s) => s.criterionName === criterion);
      point[`candidate_${i}`] = score?.compositeScore ?? 0;
    });
    return point;
  });

  return (
    <div className="space-y-6">
      {/* Radar Chart */}
      <div className="bg-white rounded-lg p-4">
        <ResponsiveContainer width="100%" height={400}>
          <RadarChart data={radarData}>
            <PolarGrid />
            <PolarAngleAxis dataKey="criterion" className="text-xs" />
            <PolarRadiusAxis angle={90} domain={[0, 100]} />
            {candidates.map((c, i) => (
              <Radar
                key={c._id}
                name={`${c.firstName} ${c.lastName}`}
                dataKey={`candidate_${i}`}
                stroke={COLORS[i % COLORS.length]}
                fill={COLORS[i % COLORS.length]}
                fillOpacity={0.1}
                strokeWidth={2}
              />
            ))}
            <Legend />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Comparison Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b">
              <th className="py-3 px-3 text-start font-medium">{t("criterion")}</th>
              {candidates.map((c, i) => (
                <th
                  key={c._id}
                  className="py-3 px-3 text-center font-medium"
                  style={{ color: COLORS[i % COLORS.length] }}
                >
                  {c.firstName} {c.lastName}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from(allCriteria).map((criterion) => {
              const scores = candidates.map(
                (c) =>
                  c.scores?.find((s) => s.criterionName === criterion)?.compositeScore ?? 0
              );
              const maxScore = Math.max(...scores);
              const minScore = Math.min(...scores);

              return (
                <tr key={criterion} className="border-b">
                  <td className="py-2 px-3 font-medium">{criterion}</td>
                  {scores.map((score, i) => (
                    <td
                      key={i}
                      className={cn(
                        "py-2 px-3 text-center font-semibold",
                        score === maxScore && "text-green-700 bg-green-50",
                        score === minScore && scores.length > 1 && score !== maxScore && "text-red-700 bg-red-50"
                      )}
                    >
                      {score}
                    </td>
                  ))}
                </tr>
              );
            })}

            {/* Overall Score Row */}
            <tr className="border-t-2 font-bold">
              <td className="py-3 px-3">{t("overall_score")}</td>
              {candidates.map((c) => (
                <td key={c._id} className="py-3 px-3 text-center">
                  {c.overallScore ?? "-"}
                </td>
              ))}
            </tr>

            {/* Match % Row */}
            <tr className="font-bold">
              <td className="py-3 px-3">{t("match_percentage")}</td>
              {candidates.map((c) => (
                <td key={c._id} className="py-3 px-3 text-center">
                  {c.matchPercentage != null ? `${c.matchPercentage}%` : "-"}
                </td>
              ))}
            </tr>

            {/* Recommendation Row */}
            <tr>
              <td className="py-3 px-3 font-bold">{t("recommendation")}</td>
              {candidates.map((c) => (
                <td key={c._id} className="py-3 px-3 text-center">
                  {c.recommendation ? (
                    <Badge
                      variant={
                        c.recommendation === "HIRE"
                          ? "success"
                          : c.recommendation === "BORDERLINE"
                          ? "warning"
                          : "destructive"
                      }
                    >
                      {c.recommendation}
                    </Badge>
                  ) : (
                    "-"
                  )}
                </td>
              ))}
            </tr>

            {/* Flags Row */}
            <tr>
              <td className="py-3 px-3 font-bold">{t("flags")}</td>
              {candidates.map((c) => (
                <td key={c._id} className="py-3 px-3 text-center">
                  {c.flags?.length ? (
                    <Badge variant="destructive">{c.flags.length}</Badge>
                  ) : (
                    <Badge variant="success">0</Badge>
                  )}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
