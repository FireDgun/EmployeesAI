"use client";

import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  UserCircle,
  Briefcase,
  BarChart3,
  Settings,
  Shield,
  CreditCard,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { usePermissions } from "@/lib/hooks/use-permissions";
import { Link } from "@/i18n/navigation";

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  permission?: string;
}

export function Sidebar() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const { can } = usePermissions();

  const navItems: NavItem[] = [
    {
      href: "/",
      label: t("dashboard"),
      icon: <LayoutDashboard className="h-5 w-5" />,
    },
    {
      href: "/employer-profile",
      label: t("employerProfile"),
      icon: <UserCircle className="h-5 w-5" />,
    },
    {
      href: "/jobs",
      label: t("jobs"),
      icon: <Briefcase className="h-5 w-5" />,
    },
    {
      href: "/analytics",
      label: t("analytics"),
      icon: <BarChart3 className="h-5 w-5" />,
      permission: "analytics.view",
    },
    {
      href: "/settings",
      label: t("settings"),
      icon: <Settings className="h-5 w-5" />,
    },
    {
      href: "/settings/team",
      label: t("team"),
      icon: <Users className="h-5 w-5" />,
      permission: "team.manage",
    },
    {
      href: "/settings/billing",
      label: t("billing"),
      icon: <CreditCard className="h-5 w-5" />,
      permission: "tenant.billing",
    },
    {
      href: "/admin",
      label: t("admin"),
      icon: <Shield className="h-5 w-5" />,
      permission: "admin.access",
    },
  ];

  const filteredItems = navItems.filter(
    (item) => !item.permission || can(item.permission as never)
  );

  return (
    <aside className="fixed top-0 end-0 z-40 h-screen w-64 border-s bg-card">
      <div className="flex h-16 items-center border-b px-6">
        <h1 className="text-xl font-bold text-primary">EmployeesAI</h1>
      </div>
      <nav className="flex flex-col gap-1 p-4">
        {filteredItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname.endsWith("/") || pathname.match(/\/[a-z]{2}$/)
              : pathname.includes(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {item.icon}
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
