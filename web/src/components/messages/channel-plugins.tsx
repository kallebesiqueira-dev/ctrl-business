"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Mail, MessageCircle, Plug, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ChannelKey = "whatsapp" | "email";

export function ChannelPlugins({
  whatsappConnected,
  emailConnected,
}: {
  whatsappConnected: boolean;
  emailConnected: boolean;
}) {
  const t = useTranslations("messagesInbox");
  const [open, setOpen] = useState(true);
  const [drawer, setDrawer] = useState<ChannelKey | null>(null);

  const cards = [
    {
      key: "whatsapp" as const,
      connected: whatsappConnected,
      icon: MessageCircle,
      tone: "bg-emerald-50 text-emerald-600",
      title: t("plugins.whatsappTitle"),
      description: t("plugins.whatsappText"),
    },
    {
      key: "email" as const,
      connected: emailConnected,
      icon: Mail,
      tone: "bg-brand-50 text-brand-600",
      title: t("plugins.emailTitle"),
      description: t("plugins.emailText"),
    },
  ];

  return (
    <section
      id="plugin-canali"
      className="rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] sm:p-5 lg:pr-16"
    >
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-3 text-left"
        aria-expanded={open}
      >
        <span className="inline-flex items-center gap-2 text-sm font-bold text-ink">
          <Plug className="size-4 text-brand-600" />
          {t("plugins.title")}
        </span>
        <span className="text-xs font-semibold text-brand-700">
          {open ? t("plugins.hide") : t("plugins.show")}
        </span>
      </button>

      {open && (
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.key}
                className="flex flex-col gap-3 rounded-[20px] border border-brand-100/80 bg-[#faf8ff] p-4 sm:flex-row sm:items-center"
              >
                <span
                  className={cn(
                    "flex size-11 shrink-0 items-center justify-center rounded-2xl",
                    card.tone
                  )}
                >
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-ink">{card.title}</h3>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-bold",
                        card.connected
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-white text-ink-faint"
                      )}
                    >
                      {card.connected ? t("plugins.connected") : t("plugins.disconnected")}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-ink-soft">{card.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawer(card.key)}
                  className={cn(
                    "h-9 shrink-0 rounded-full px-4 text-xs font-semibold",
                    card.connected
                      ? "bg-white text-brand-700 shadow-sm"
                      : "bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white"
                  )}
                >
                  {card.connected ? t("plugins.configure") : t("plugins.connect")}
                </button>
              </article>
            );
          })}
        </div>
      )}

      {drawer && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#17141f]/40 p-3 sm:items-center">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="channel-plugin-title"
            className="w-full max-w-md rounded-[24px] bg-white p-5 shadow-[0_24px_60px_-24px_rgb(76_29_149_/_0.55)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="channel-plugin-title" className="text-base font-bold text-ink">
                  {drawer === "whatsapp"
                    ? t("plugins.whatsappDrawerTitle")
                    : t("plugins.emailDrawerTitle")}
                </h2>
                <p className="mt-1 text-xs text-ink-soft">
                  {(drawer === "whatsapp" ? whatsappConnected : emailConnected)
                    ? t("plugins.drawerConnected")
                    : t("plugins.drawerDisconnected")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawer(null)}
                className="rounded-full p-1.5 text-ink-faint hover:bg-surface hover:text-ink"
                aria-label={t("plugins.close")}
              >
                <X className="size-4" />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              {drawer === "whatsapp" ? t("plugins.whatsappSetup") : t("plugins.emailSetup")}
            </p>
            <ul className="mt-3 space-y-1.5 text-xs text-ink">
              {(drawer === "whatsapp"
                ? ["WHATSAPP_ACCESS_TOKEN", "WHATSAPP_PHONE_NUMBER_ID", "WHATSAPP_VERIFY_TOKEN"]
                : ["RESEND_API_KEY", "EMAIL_FROM"]
              ).map((name) => (
                <li key={name} className="rounded-xl bg-[#f6f3fc] px-3 py-2 font-mono">
                  {name}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setDrawer(null)}
              className="mt-4 h-10 w-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-sm font-semibold text-white"
            >
              {t("plugins.close")}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
