import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Clock, Mail, MessageCircle, MessagesSquare, Users } from "lucide-react";
import { ChannelPlugins } from "@/components/messages/channel-plugins";
import { InboxShell } from "@/components/messages/inbox-shell";
import { getConversationThread } from "@/server/conversations";
import {
  getChannelPluginStatus,
  getInboxLead,
  getMessagesDashboard,
  listInboxConversations,
  listLeadsForConversation,
  type InboxFilter,
} from "@/server/messages-dashboard";

const FILTERS: InboxFilter[] = ["all", "whatsapp", "email", "unread"];

function formatCount(value: number, locale: string) {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "it-IT").format(value);
}

function formatReplyTime(ms: number | null, locale: string, empty: string) {
  if (ms == null) return empty;
  const minutes = Math.max(1, Math.round(ms / 60000));
  if (minutes < 60) {
    return locale === "en" ? `${minutes} min` : `${minutes} min`;
  }
  const hours = Math.round(minutes / 60);
  return locale === "en" ? `${hours} h` : `${hours} h`;
}

export async function MessagesScreen({
  selectedId,
  searchParams,
}: {
  selectedId?: string;
  searchParams: { q?: string; filter?: string };
}) {
  const t = await getTranslations("messagesInbox");
  const locale = await getLocale();
  const filter = FILTERS.includes(searchParams.filter as InboxFilter)
    ? (searchParams.filter as InboxFilter)
    : "all";

  const [dashboard, conversations, leads, plugins] = await Promise.all([
    getMessagesDashboard(),
    listInboxConversations({ q: searchParams.q, filter }),
    listLeadsForConversation(),
    getChannelPluginStatus(),
  ]);

  const resolvedId =
    selectedId ??
    conversations[0]?.id ??
    null;

  const threadResult = resolvedId
    ? await getConversationThread(resolvedId).catch(() => null)
    : null;
  const lead = await getInboxLead(threadResult?.conversation.leadId ?? null);

  const kpis = [
    {
      key: "total",
      icon: MessageCircle,
      value: formatCount(dashboard.total, locale),
      delta: dashboard.totalDelta,
      showDelta: dashboard.total > 0,
      tone: "bg-brand-50 text-brand-600",
    },
    {
      key: "whatsapp",
      icon: MessageCircle,
      value: formatCount(dashboard.whatsapp, locale),
      delta: dashboard.whatsappDelta,
      showDelta: dashboard.whatsapp > 0,
      tone: "bg-emerald-50 text-emerald-600",
    },
    {
      key: "email",
      icon: Mail,
      value: formatCount(dashboard.email, locale),
      delta: dashboard.emailDelta,
      showDelta: dashboard.email > 0,
      tone: "bg-brand-50 text-brand-600",
    },
    {
      key: "active",
      icon: Users,
      value: formatCount(dashboard.active, locale),
      delta: 0,
      showDelta: false,
      tone: "bg-brand-50 text-brand-600",
    },
    {
      key: "replyTime",
      icon: Clock,
      value: formatReplyTime(dashboard.avgReplyMs, locale, t("noReplyTime")),
      delta: 0,
      showDelta: false,
      tone: "bg-brand-50 text-brand-600",
    },
  ] as const;

  return (
    <div className="space-y-3 overflow-x-hidden pb-16">
      <section className="messages-hero relative overflow-hidden rounded-3xl shadow-[0_18px_40px_-24px_rgb(76_29_149_/_0.7)]">
        <Image
          src="/images/prospezione-hero-bg.webp"
          alt=""
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        <div className="pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r from-[#4c1d95]/55 via-[#5b21b6]/22 to-transparent lg:w-[62%]" />
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[50%] lg:block">
          <Image
            src="/messages/hero-cutout.webp"
            alt={t("heroAlt")}
            fill
            priority
            unoptimized
            className="object-contain object-right p-2"
            sizes="(min-width: 1024px) 50vw, 100vw"
          />
        </div>
        <div className="relative grid items-center gap-2 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,46%)] lg:gap-4 lg:px-7 lg:py-4">
          <div className="relative z-10 min-w-0 lg:py-1">
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-white">
              <MessagesSquare className="size-4" />
              {t("eyebrow")}
            </p>
            <h1 className="mt-1.5 max-w-xl text-[1.55rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-white lg:mt-2 xl:text-[1.9rem]">
              {t("titleLead")}
              <br />
              <span className="text-[#ddd6fe]">{t("titleHighlight")}</span>
            </h1>
            <p className="mt-1.5 max-w-lg text-[14px] leading-relaxed text-white/90 lg:mt-2">
              {t("subtitle")}
            </p>
          </div>
          <div className="relative mx-auto h-24 w-full max-w-md lg:hidden">
            <Image
              src="/messages/hero-cutout.webp"
              alt={t("heroAlt")}
              fill
              unoptimized
              className="object-contain object-center"
              sizes="100vw"
              priority
            />
          </div>
        </div>
      </section>

      <section className="messages-kpis grid grid-cols-2 gap-3 xl:grid-cols-5">
        {kpis.map(({ key, icon: Icon, value, delta, showDelta, tone }) => (
          <article
            key={key}
            className="flex items-center gap-3 rounded-[22px] border border-brand-100/70 bg-white px-3 py-2.5 shadow-[0_10px_24px_-20px_rgb(76_29_149_/_0.4)]"
          >
            <span className={`flex size-10 shrink-0 items-center justify-center rounded-2xl ${tone}`}>
              <Icon className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium leading-tight text-ink-soft">{t(`kpis.${key}`)}</p>
              <div className="mt-0.5 flex items-end gap-1.5">
                <p className="text-[1.2rem] font-extrabold leading-none tracking-tight text-ink">
                  {value}
                </p>
                {showDelta && (
                  <span className="mb-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-600">
                    {delta >= 0 ? "↑" : "↓"} {Math.abs(delta)}%
                  </span>
                )}
              </div>
            </div>
          </article>
        ))}
      </section>

      <InboxShell
        conversations={conversations.map((conversation) =>
          conversation.id === threadResult?.conversation.id
            ? { ...conversation, unreadCount: 0 }
            : conversation
        )}
        selectedId={threadResult?.conversation.id ?? null}
        thread={
          threadResult
            ? {
                conversation: threadResult.conversation,
                messages: threadResult.messages.map((message) => ({
                  id: message.id,
                  direction: message.direction,
                  status: message.status,
                  body: message.body,
                  createdAt: message.createdAt.toISOString(),
                })),
              }
            : null
        }
        lead={lead}
        leads={leads}
        query={searchParams.q ?? ""}
        filter={filter}
        conversationCount={dashboard.conversationCount}
      />

      <ChannelPlugins
        whatsappConnected={plugins.whatsappConnected}
        emailConnected={plugins.emailConnected}
      />
    </div>
  );
}
