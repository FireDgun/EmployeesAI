"use client";

import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { LogOut, Globe, User } from "lucide-react";

export function Topbar() {
  const t = useTranslations("common");
  const authT = useTranslations("auth");
  const { data: session } = useSession();
  const locale = useLocale();
  const router = useRouter();

  const toggleLocale = () => {
    const newLocale = locale === "he" ? "en" : "he";
    const path = window.location.pathname.replace(`/${locale}`, `/${newLocale}`);
    router.push(path);
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-card px-6 me-64">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold">{t("appName")}</h2>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={toggleLocale}
          className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <Globe className="h-4 w-4" />
          {locale === "he" ? "EN" : "עב"}
        </button>

        {session?.user && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-md bg-muted px-3 py-1.5">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">
                {session.user.name || session.user.email}
              </span>
            </div>

            <button
              onClick={() => signOut({ callbackUrl: `/${locale}/login` })}
              className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-destructive hover:bg-destructive/10 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              {authT("logout")}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
