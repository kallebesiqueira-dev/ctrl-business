"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Home,
  Sparkles,
  Users,
  MessageCircle,
  Mail,
  CalendarDays,
  Zap,
  Layers,
  BarChart3,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Crown,
  ArrowRight,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

/* Sidebar order is fixed by spec §4 — do not reorder or add entries. */
const NAV_ITEMS = [
  { key: "home", href: "/app", icon: Home },
  { key: "prospecting", href: "/app/prospecting", icon: Sparkles },
  { key: "leads", href: "/app/leads", icon: Users },
  { key: "messages", href: "/app/messages", icon: MessageCircle },
  { key: "emailMarketing", href: "/app/email-marketing", icon: Mail },
  { key: "calendar", href: "/app/calendar", icon: CalendarDays },
  { key: "automations", href: "/app/automations", icon: Zap },
  { key: "segments", href: "/app/segments", icon: Layers },
  { key: "results", href: "/app/results", icon: BarChart3 },
  { key: "settings", href: "/app/settings", icon: Settings },
] as const;

export function Sidebar({
  collapsed,
  unreadMessages,
  onToggleCollapsed,
  onNavigate,
}: {
  collapsed: boolean;
  unreadMessages: number;
  onToggleCollapsed: () => void;
  onNavigate?: () => void;
}) {
  const t = useTranslations("nav");
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "flex h-full flex-col rounded-[24px] bg-white p-3 shadow-[0_10px_30px_-18px_rgb(76_29_149_/_0.28)]",
        collapsed ? "w-[84px]" : "w-[248px]"
      )}
    >
      <div className={cn("flex items-center gap-2 px-1 py-1", collapsed && "flex-col")}>
        <Link href="/app" className="min-w-0" onClick={onNavigate}>
          {collapsed ? <LogoMarkOnly /> : <Logo />}
        </Link>
        <button
          type="button"
          onClick={onToggleCollapsed}
          data-testid="sidebar-collapse"
          title={collapsed ? t("expandSidebar") : t("collapseSidebar")}
          className="ml-auto hidden size-8 items-center justify-center rounded-lg text-ink-faint transition hover:bg-surface hover:text-ink lg:flex"
          aria-label={collapsed ? t("expandSidebar") : t("collapseSidebar")}
          aria-pressed={collapsed}
        >
          {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
        </button>
      </div>

      <nav className="mt-5 flex-1 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ key, href, icon: Icon }) => {
          const active = href === "/app" ? pathname === "/app" : pathname.startsWith(href);
          const showBadge = key === "messages" && unreadMessages > 0;
          return (
            <Link
              key={key}
              href={href}
              onClick={onNavigate}
              title={collapsed ? t(key) : undefined}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-colors",
                collapsed && "justify-center px-0",
                active
                  ? "bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white shadow-[0_10px_20px_-12px_rgb(124_58_237_/_0.9)]"
                  : "text-ink-soft hover:bg-[#f6f3fc] hover:text-ink"
              )}
            >
              <Icon className="size-[18px] shrink-0" strokeWidth={active ? 2.2 : 1.8} />
              {!collapsed && <span className="flex-1 truncate">{t(key)}</span>}
              {!collapsed && showBadge && (
                <span
                  className={cn(
                    "flex min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold",
                    active ? "bg-white/20 text-white" : "bg-brand-600 text-white"
                  )}
                >
                  {unreadMessages > 99 ? "99+" : unreadMessages}
                </span>
              )}
              {collapsed && showBadge && (
                <span className="absolute ml-6 mt-[-18px] size-2 rounded-full bg-brand-500" />
              )}
            </Link>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="mt-4 rounded-[22px] bg-gradient-to-br from-[#7C3AED] via-[#6D28D9] to-[#4C1D95] p-4 text-white shadow-[0_16px_30px_-18px_rgb(76_29_149_/_0.9)]">
          <div className="flex items-center gap-2">
            <Crown className="size-4" />
            <p className="text-sm font-bold">{t("planPro")}</p>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-white/80">{t("planProText")}</p>
          <Link
            href="/app/settings/plan"
            onClick={onNavigate}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-brand-700 transition hover:scale-[1.03]"
          >
            {t("managePlan")}
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      )}
    </aside>
  );
}

function LogoMarkOnly() {
  return (
    <span className="flex size-9 items-center justify-center rounded-xl bg-ink text-white" aria-hidden>
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 6.5a4.3 4.3 0 0 0-3.8-2H11a3.5 3.5 0 0 0 0 7h2a3.5 3.5 0 0 1 0 7h-2.3A4.3 4.3 0 0 1 7 16.5" />
        <path d="M12 2.5v19" />
      </svg>
    </span>
  );
}
