import { useTranslations } from "next-intl";
import { LayoutDashboard, Briefcase, Users, Phone, MessageSquare } from "lucide-react";

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm">
      <div className="flex items-center gap-4">
        <div className={`rounded-lg p-3 ${color}`}>{icon}</div>
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-3xl font-bold">{value}</p>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const t = useTranslations("dashboard");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">{t("welcome")}</h1>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<Briefcase className="h-6 w-6 text-blue-600" />}
          label={t("activeJobs")}
          value={0}
          color="bg-blue-50"
        />
        <StatCard
          icon={<Users className="h-6 w-6 text-green-600" />}
          label={t("totalCandidates")}
          value={0}
          color="bg-green-50"
        />
        <StatCard
          icon={<Phone className="h-6 w-6 text-orange-600" />}
          label={t("pendingInterviews")}
          value={0}
          color="bg-orange-50"
        />
        <StatCard
          icon={<MessageSquare className="h-6 w-6 text-purple-600" />}
          label={t("pendingReferences")}
          value={0}
          color="bg-purple-50"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">{t("recentActivity")}</h2>
          <p className="text-sm text-muted-foreground">
            {t("welcome")}! 👋
          </p>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">{t("quickActions")}</h2>
          <div className="flex gap-3">
            <a
              href="jobs/new"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              {t("newJob")}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
