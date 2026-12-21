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
  Filter,
  BarChart3,
  Settings,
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
  { key: "segments", href: "/app/segments", icon: Filter },
  { key: "results", href: "/app/results", icon: BarChart3 },
  { key: "settings", href: "/app/settings", icon: Settings },
] as const;

export function Sidebar() {
  const t = useTranslations("nav");
  const pathname = usePathname();

  return (
    <aside className="sticky top-4 hidden h-[calc(100vh-2rem)] w-60 shrink-0 flex-col rounded-xl2 bg-card p-4 shadow-soft lg:flex">
      <Link href="/app" className="px-2 py-1">
        <Logo />
      </Link>

      <nav className="mt-6 flex-1 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ key, href, icon: Icon }) => {
          const active =
            href === "/app" ? pathname === "/app" : pathname.startsWith(href);
          return (
            <Link
              key={key}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "gradient-brand text-white shadow-soft"
                  : "text-ink-soft hover:bg-surface hover:text-ink"
              )}
            >
              <Icon className="size-4.5" strokeWidth={active ? 2.2 : 1.8} />
              {t(key)}
            </Link>
          );
        })}
      </nav>

      {/* Piano Pro card (spec §4) */}
      <div className="gradient-brand mt-4 rounded-xl2 p-4 text-white">
        <p className="text-sm font-bold">{t("planPro")}</p>
        <p className="mt-1 text-xs text-white/80">{t("planProText")}</p>
        <Link
          href="/app/settings/plan"
          className="mt-3 inline-block rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-brand-700 transition-transform hover:scale-[1.03]"
        >
          {t("managePlan")}
        </Link>
      </div>
    </aside>
  );
}
