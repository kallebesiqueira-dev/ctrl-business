"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Bell, LogOut, Search } from "lucide-react";
import { LanguageSwitcher } from "@/components/language-switcher";
import { authClient } from "@/lib/auth-client";

export function AppHeader({
  userName,
  userImage,
}: {
  userName: string;
  userImage?: string;
}) {
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const router = useRouter();

  async function handleLogout() {
    await authClient.signOut();
    router.push("/login");
  }

  return (
    <header className="flex items-center gap-3 rounded-xl2 bg-card px-4 py-3 shadow-card">
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
        <input
          type="search"
          placeholder={t("searchPlaceholder")}
          className="h-10 w-full max-w-xl rounded-full border border-transparent bg-surface pl-10 pr-4 text-sm text-ink placeholder:text-ink-faint focus:border-brand-300 focus:outline-none"
        />
      </div>

      <LanguageSwitcher className="hidden sm:inline-flex" />

      <button
        type="button"
        className="relative flex size-10 items-center justify-center rounded-full bg-surface text-ink-soft transition-colors hover:text-ink"
        aria-label="Notifications"
      >
        <Bell className="size-4.5" />
      </button>

      <div className="flex items-center gap-2.5 border-l border-brand-100 pl-3">
        {userImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={userImage}
            alt=""
            className="size-9 rounded-full object-cover"
          />
        ) : (
          <span className="gradient-brand flex size-9 items-center justify-center rounded-full text-sm font-bold text-white">
            {userName.charAt(0).toUpperCase()}
          </span>
        )}
        <span className="hidden max-w-32 truncate text-sm font-semibold text-ink md:block">
          {userName}
        </span>
        <button
          type="button"
          onClick={handleLogout}
          className="flex size-9 items-center justify-center rounded-full text-ink-faint transition-colors hover:bg-surface hover:text-ink"
          aria-label={tc("logout")}
          title={tc("logout")}
        >
          <LogOut className="size-4" />
        </button>
      </div>
    </header>
  );
}
