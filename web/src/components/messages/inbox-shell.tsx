"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowLeft,
  CheckCheck,
  Info,
  Mail,
  MessageCircle,
  MoreHorizontal,
  Phone,
  Search,
} from "lucide-react";
import { Composer } from "@/components/messages/composer";
import { ContactPanel } from "@/components/messages/contact-panel";
import { NewConversationButton } from "@/components/messages/new-conversation";
import type {
  InboxConversation,
  InboxFilter,
  InboxLead,
} from "@/server/messages-dashboard";
import { cn } from "@/lib/utils";

type ThreadMessage = {
  id: string;
  direction: "inbound" | "outbound";
  status: string;
  body: string;
  createdAt: string;
};

type LeadOption = {
  id: string;
  companyName: string;
  email: string | null;
  phone: string | null;
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function formatWhen(value: string | Date | null, locale: string) {
  if (!value) return "";
  const date = new Date(value);
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  if (sameDay) {
    return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "it-IT", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) {
    return "yesterday";
  }
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "it-IT", {
    day: "numeric",
    month: "short",
  }).format(date);
}

export function InboxShell({
  conversations,
  selectedId,
  thread,
  lead,
  leads,
  query,
  filter,
  conversationCount,
}: {
  conversations: InboxConversation[];
  selectedId: string | null;
  thread: {
    conversation: {
      id: string;
      channel: "whatsapp" | "email";
      subject: string | null;
      leadId: string | null;
      leadName: string | null;
      leadEmail: string | null;
      leadPhone: string | null;
      leadSuppressed: boolean | null;
    };
    messages: ThreadMessage[];
  } | null;
  lead: InboxLead | null;
  leads: LeadOption[];
  query: string;
  filter: InboxFilter;
  conversationCount: number;
}) {
  const t = useTranslations("messagesInbox");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [pane, setPane] = useState<"list" | "thread" | "details">(
    pathname.startsWith("/app/messages/") ? "thread" : "list"
  );
  const [panePath, setPanePath] = useState(pathname);
  const [search, setSearch] = useState(query);
  const [searchQuery, setSearchQuery] = useState(query);
  if (panePath !== pathname) {
    setPanePath(pathname);
    setPane(pathname.startsWith("/app/messages/") ? "thread" : "list");
  }
  if (searchQuery !== query) {
    setSearchQuery(query);
    setSearch(query);
  }

  useEffect(() => {
    document.documentElement.dataset.inboxPane = pane;
    return () => {
      delete document.documentElement.dataset.inboxPane;
    };
  }, [pane]);

  const selected = useMemo(
    () => conversations.find((item) => item.id === selectedId) ?? null,
    [conversations, selectedId]
  );

  function applyFilters(next: { q?: string; filter?: InboxFilter }) {
    const params = new URLSearchParams();
    const q = next.q ?? search;
    const nextFilter = next.filter ?? filter;
    if (q.trim()) params.set("q", q.trim());
    if (nextFilter !== "all") params.set("filter", nextFilter);
    const suffix = params.toString() ? `?${params.toString()}` : "";
    router.push(selectedId ? `/app/messages/${selectedId}${suffix}` : `/app/messages${suffix}`);
  }

  const contactName =
    thread?.conversation.leadName ??
    thread?.conversation.subject ??
    selected?.leadName ??
    selected?.subject ??
    "—";

  return (
    <section className="grid min-h-[480px] min-w-0 gap-3 overflow-x-hidden max-lg:data-[pane=thread]:min-h-[calc(100vh-8.5rem)] max-lg:data-[pane=details]:min-h-[calc(100vh-8.5rem)] lg:h-[calc(100vh-26.5rem)] lg:min-h-[430px] lg:grid-cols-[minmax(240px,280px)_minmax(0,1fr)_minmax(240px,280px)]" data-pane={pane}>
      <div
        className={cn(
          "flex min-h-0 flex-col rounded-[24px] bg-white p-3 elev-card",
          pane !== "list" && "hidden lg:flex"
        )}
      >
        <div className="flex items-center gap-2">
          <label className="flex h-9 min-w-0 flex-1 items-center gap-1.5 rounded-full border border-brand-100 bg-white px-3">
            <span className="sr-only">{t("filterLabel")}</span>
            <select
              value={filter}
              onChange={(e) => applyFilters({ filter: e.target.value as InboxFilter })}
              className="min-w-0 flex-1 appearance-none bg-transparent text-xs font-semibold text-ink focus:outline-none"
            >
              <option value="all">{t("filterAll")}</option>
              <option value="whatsapp">{t("filterWhatsapp")}</option>
              <option value="email">{t("filterEmail")}</option>
              <option value="unread">{t("filterUnread")}</option>
            </select>
            <span className="rounded-full bg-brand-600 px-1.5 text-[10px] font-bold text-white">
              {conversationCount}
            </span>
          </label>
          <NewConversationButton leads={leads} />
        </div>

        <form
          className="relative mt-2"
          onSubmit={(e) => {
            e.preventDefault();
            applyFilters({ q: search });
          }}
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-ink-faint" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="h-9 w-full rounded-full border border-brand-100 bg-[#f8f6fd] pl-8 pr-3 text-xs text-ink placeholder:text-ink-faint focus:border-brand-300 focus:outline-none"
          />
        </form>

        <ul className="mt-3 min-h-0 flex-1 space-y-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <li className="px-2 py-6 text-sm text-ink-faint">{t("empty")}</li>
          ) : (
            conversations.map((conversation) => {
              const name = conversation.leadName ?? conversation.subject ?? "—";
              const active = conversation.id === selectedId;
              return (
                <li key={conversation.id}>
                  <Link
                    href={`/app/messages/${conversation.id}`}
                    onClick={() => setPane("thread")}
                    className={cn(
                      "flex items-center gap-2.5 rounded-2xl px-2.5 py-2.5 transition",
                      active ? "bg-[#f3edff]" : "hover:bg-[#f8f6fd]"
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-10 shrink-0 items-center justify-center rounded-full",
                        conversation.channel === "whatsapp"
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-brand-50 text-brand-600"
                      )}
                    >
                      {conversation.channel === "whatsapp" ? (
                        <MessageCircle className="size-4" />
                      ) : (
                        <Mail className="size-4" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-ink">{name}</span>
                        <span className="shrink-0 text-[10px] text-ink-faint">
                          {(() => {
                            const label = formatWhen(conversation.lastMessageAt, locale);
                            return label === "yesterday" ? t("yesterday") : label;
                          })()}
                        </span>
                      </span>
                      <span className="mt-0.5 flex items-center justify-between gap-2">
                        <span className="truncate text-xs text-ink-faint">
                          {conversation.preview ?? t("noPreview")}
                        </span>
                        {conversation.unreadCount > 0 && (
                          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white">
                            {conversation.unreadCount}
                          </span>
                        )}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })
          )}
        </ul>
      </div>

      <div
        className={cn(
          "flex min-h-0 min-w-0 flex-col rounded-[24px] bg-white elev-card",
          pane !== "thread" && "hidden lg:flex"
        )}
      >
        {!thread ? (
          <div className="flex flex-1 items-center justify-center p-6 text-sm text-ink-faint">
            {t("selectConversation")}
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 border-b border-brand-100/70 px-3 py-3">
              <button
                type="button"
                onClick={() => setPane("list")}
                className="rounded-full p-1.5 text-ink-soft lg:hidden"
                aria-label={t("backToList")}
              >
                <ArrowLeft className="size-4" />
              </button>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#1e3a5f] text-xs font-bold text-white">
                {initials(contactName)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-ink">{contactName}</p>
                <p className="flex items-center gap-1.5 text-[11px] text-ink-faint">
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      thread.conversation.channel === "whatsapp"
                        ? "bg-emerald-500"
                        : "bg-brand-500"
                    )}
                  />
                  {thread.conversation.channel === "whatsapp"
                    ? t("channelWhatsapp")
                    : t("channelEmail")}
                </p>
              </div>
              {thread.conversation.leadPhone && (
                <a
                  href={`tel:${thread.conversation.leadPhone}`}
                  className="rounded-full p-2 text-ink-soft hover:bg-surface"
                  aria-label={t("call")}
                  title={t("call")}
                >
                  <Phone className="size-4" />
                </a>
              )}
              <button
                type="button"
                onClick={() => setPane("details")}
                className="rounded-full p-2 text-ink-soft hover:bg-surface lg:hidden"
                aria-label={t("tabDetails")}
              >
                <Info className="size-4" />
              </button>
              {thread.conversation.leadId && (
                <Link
                  href={`/app/leads/${thread.conversation.leadId}`}
                  className="rounded-full p-2 text-ink-soft hover:bg-surface"
                  aria-label={t("openLead")}
                >
                  <MoreHorizontal className="size-4" />
                </Link>
              )}
            </div>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-4">
              {thread.messages.length === 0 ? (
                <p className="text-sm text-ink-faint">{t("noMessages")}</p>
              ) : (
                thread.messages.map((message) => {
                  const outbound = message.direction === "outbound";
                  return (
                    <div
                      key={message.id}
                      className={cn("flex items-end gap-2", outbound && "justify-end")}
                    >
                      {!outbound && (
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#1e3a5f] text-[10px] font-bold text-white">
                          {initials(contactName)}
                        </span>
                      )}
                      <div
                        className={cn(
                          "max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm",
                          outbound
                            ? "rounded-br-md bg-[#7C3AED] text-white"
                            : "rounded-bl-md bg-[#f4f1fb] text-ink"
                        )}
                      >
                        <p className="whitespace-pre-wrap">{message.body}</p>
                        <p
                          className={cn(
                            "mt-1 flex items-center justify-end gap-1 text-[10px]",
                            outbound ? "text-white/75" : "text-ink-faint"
                          )}
                        >
                          {(() => {
                            const label = formatWhen(message.createdAt, locale);
                            return label === "yesterday" ? t("yesterday") : label;
                          })()}
                          {outbound && message.status !== "failed" && (
                            <CheckCheck className="size-3" />
                          )}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="border-t border-brand-100/70 p-3">
              <Composer
                conversationId={thread.conversation.id}
                suppressed={Boolean(thread.conversation.leadSuppressed)}
              />
            </div>
          </>
        )}
      </div>

      <div className={cn("min-h-0", pane !== "details" && "hidden lg:block")}>
        {thread ? (
          <ContactPanel
            lead={lead}
            fallbackName={contactName}
            onClose={() => setPane("thread")}
          />
        ) : (
          <div className="flex h-full items-center justify-center rounded-[24px] bg-white p-6 text-sm text-ink-faint elev-card">
            {t("selectConversation")}
          </div>
        )}
      </div>
    </section>
  );
}
