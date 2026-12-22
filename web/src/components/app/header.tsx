"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Bell, LogOut, Menu, Search, Settings } from "lucide-react";
import { AppLanguageSwitcher } from "@/components/app/app-language-switcher";
import { authClient } from "@/lib/auth-client";

export function AppHeader({
  userName,
  userEmail,
  userImage,
  unreadMessages,
  onOpenMobileNav,
}: {
  userName: string;
  userEmail: string;
  userImage?: string;
  unreadMessages: number;
  onOpenMobileNav: () => void;
}) {
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const router = useRouter();
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const notesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
      if (!notesRef.current?.contains(event.target as Node)) setNotesOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  async function handleLogout() {
    await authClient.signOut();
    router.push("/login");
  }

  function onSearch(event: React.FormEvent) {
    event.preventDefault();
    const q = query.trim();
    router.push(q ? `/app/leads?q=${encodeURIComponent(q)}` : "/app/leads");
  }

  return (
    <header className="flex items-center gap-2 rounded-[22px] bg-white px-3 py-2.5 shadow-[0_8px_24px_-18px_rgb(76_29_149_/_0.3)] sm:gap-3 sm:px-4">
      <button
        type="button"
        onClick={onOpenMobileNav}
        className="flex size-10 items-center justify-center rounded-full bg-[#f6f3fc] text-ink-soft lg:hidden"
        aria-label={t("openMenu")}
      >
        <Menu className="size-5" />
      </button>

      <form onSubmit={onSearch} className="min-w-0 flex-1">
        <div className="relative w-full max-w-xl">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("searchPlaceholder")}
            className="h-11 w-full rounded-full border border-transparent bg-[#f6f3fc] pl-10 pr-[4.25rem] text-sm text-ink placeholder:text-ink-faint focus:border-brand-300 focus:bg-white focus:outline-none"
          />
          <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded-md border border-[#e4dcf4] bg-white px-1.5 py-0.5 text-[10px] font-semibold text-ink-faint sm:inline">
            ⌘ K
          </kbd>
        </div>
      </form>

      <AppLanguageSwitcher className="hidden sm:block" />

      <div ref={notesRef} className="relative">
        <button
          type="button"
          onClick={() => setNotesOpen((value) => !value)}
          className="relative flex size-10 items-center justify-center rounded-full bg-[#f6f3fc] text-ink-soft transition hover:text-ink"
          aria-label={t("notifications")}
          aria-expanded={notesOpen}
        >
          <Bell className="size-4.5" />
          {unreadMessages > 0 && (
            <span className="absolute right-2 top-2 size-2 rounded-full bg-brand-600" />
          )}
        </button>
        {notesOpen && (
          <div className="absolute right-0 z-40 mt-2 w-64 rounded-2xl border border-[#efeaf8] bg-white p-3 shadow-[0_18px_40px_-18px_rgb(76_29_149_/_0.45)]">
            {unreadMessages > 0 ? (
              <Link
                href="/app/messages"
                onClick={() => setNotesOpen(false)}
                className="block rounded-xl bg-brand-50 px-3 py-2 text-sm font-medium text-brand-700"
              >
                {t("unreadMessages", { count: unreadMessages })}
              </Link>
            ) : (
              <p className="px-1 py-2 text-sm text-ink-soft">{t("noNotifications")}</p>
            )}
          </div>
        )}
      </div>

      <div ref={menuRef} className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen((value) => !value)}
          className="snake-ring relative flex size-10 items-center justify-center overflow-hidden rounded-full p-[2px]"
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          aria-label={userName}
        >
          <span className="snake-ring-trail" aria-hidden />
          {userImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={userImage} alt="" className="relative size-9 rounded-full object-cover" />
          ) : (
            <span className="relative flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-[#7C3AED] to-[#9333EA] text-sm font-bold text-white">
              {userName.charAt(0).toUpperCase()}
            </span>
          )}
        </button>
        {menuOpen && (
          <div
            role="menu"
            className="absolute right-0 z-40 mt-2 w-56 overflow-hidden rounded-2xl border border-[#efeaf8] bg-white py-1.5 shadow-[0_18px_40px_-18px_rgb(76_29_149_/_0.45)]"
          >
            <div className="border-b border-[#f1edfa] px-3 py-2">
              <p className="truncate text-sm font-semibold text-ink">{userName}</p>
              <p className="truncate text-xs text-ink-soft">{userEmail}</p>
            </div>
            <Link
              href="/app/settings"
              role="menuitem"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 text-sm text-ink-soft hover:bg-surface hover:text-ink"
            >
              <Settings className="size-4" />
              {t("settings")}
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-ink-soft hover:bg-surface hover:text-ink"
            >
              <LogOut className="size-4" />
              {tc("logout")}
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
