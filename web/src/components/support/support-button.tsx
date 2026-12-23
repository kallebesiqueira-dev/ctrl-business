"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { CheckCheck, CirclePlay, HelpCircle, RotateCcw, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { TutorialVideoModal } from "@/components/support/tutorial-video-modal";
import { askAssistant, createSupportTicket, type AssistantIntent } from "@/server/support";
import { cn } from "@/lib/utils";

type ChatAction = { href: string; label: string };
type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  text: string;
  at: string;
  actions?: ChatAction[];
};

const STARTER_KEYS = [
  "findLeads",
  "pipeline",
  "campaign",
  "connect",
  "support",
] as const;

function nowLabel(locale: string) {
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "it-IT", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
}

export function SupportButton() {
  const t = useTranslations("support");
  const tc = useTranslations("common");
  const locale = useLocale();
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [ticketOpen, setTicketOpen] = useState(false);
  const [ticketSent, setTicketSent] = useState(false);
  const [loadingTicket, setLoadingTicket] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const idRef = useRef(0);
  const aliveRef = useRef(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chips, setChips] = useState<string[]>([]);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);

  function nextId(prefix: string) {
    idRef.current += 1;
    return `${prefix}-${idRef.current}`;
  }

  function greeting(): ChatMessage {
    return {
      id: "greet",
      role: "assistant",
      text: t("chat.greeting"),
      at: nowLabel(locale),
    };
  }

  function starterChips() {
    return STARTER_KEYS.map((key) => t(`chat.chips.${key}`));
  }

  const closeTutorial = useCallback(() => setTutorialOpen(false), []);

  function resetChat() {
    setMessages([greeting()]);
    setChips(starterChips());
    setDraft("");
    setTyping(false);
    setTicketOpen(false);
    setTicketSent(false);
    setError(null);
  }

  useEffect(() => {
    if (!open || tutorialOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, tutorialOpen]);

  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: scrollerRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing, chips, ticketOpen]);

  function followUps(intent: AssistantIntent): { chips: string[]; actions: ChatAction[] } {
    switch (intent) {
      case "prospecting":
        return {
          chips: [t("chat.chips.pipeline"), t("chat.chips.campaign")],
          actions: [{ href: "/app/prospecting", label: t("chat.actions.prospecting") }],
        };
      case "pipeline":
        return {
          chips: [t("chat.chips.findLeads"), t("chat.chips.messages")],
          actions: [{ href: "/app/leads", label: t("chat.actions.leads") }],
        };
      case "campaign":
        return {
          chips: [t("chat.chips.connect"), t("chat.chips.support")],
          actions: [{ href: "/app/email-marketing", label: t("chat.actions.campaigns") }],
        };
      case "connect":
        return {
          chips: [t("chat.chips.messages"), t("chat.chips.support")],
          actions: [
            { href: "/app/messages", label: t("chat.actions.messages") },
            { href: "/app/calendar", label: t("chat.actions.calendar") },
          ],
        };
      case "messages":
        return {
          chips: [t("chat.chips.pipeline"), t("chat.chips.support")],
          actions: [{ href: "/app/messages", label: t("chat.actions.messages") }],
        };
      case "credits":
        return {
          chips: [t("chat.chips.support")],
          actions: [{ href: "/app/settings/plan", label: t("chat.actions.plan") }],
        };
      case "support":
        return {
          chips: [t("chat.chips.findLeads"), t("chat.chips.pipeline")],
          actions: [{ href: "/app/help", label: t("chat.actions.help") }],
        };
      case "fallback":
        return {
          chips: starterChips(),
          actions: [{ href: "/app/help", label: t("chat.actions.help") }],
        };
      default: {
        const exhaustive: never = intent;
        return exhaustive;
      }
    }
  }

  async function send(text: string) {
    const question = text.trim();
    if (!question || typing) return;
    const userMessage: ChatMessage = {
      id: nextId("u"),
      role: "user",
      text: question,
      at: nowLabel(locale),
    };
    setMessages((current) => [...current, userMessage]);
    setDraft("");
    setChips([]);
    setTyping(true);
    setError(null);

    const result = await askAssistant(question).catch(() => ({
      intent: "fallback" as const,
      text: null,
    }));
    await new Promise((resolve) => setTimeout(resolve, 700));
    if (!aliveRef.current) return;

    const follow = followUps(result.intent);
    const reply = result.text || t(`chat.replies.${result.intent}`);
    setTyping(false);
    setMessages((current) => [
      ...current,
      {
        id: nextId("a"),
        role: "assistant",
        text: reply,
        at: nowLabel(locale),
        actions: follow.actions,
      },
    ]);
    setChips(follow.chips);
    if (result.intent === "support") setTicketOpen(true);
  }

  async function onSubmitTicket(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoadingTicket(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    try {
      await createSupportTicket({
        subject: String(form.get("subject") ?? ""),
        body: String(form.get("body") ?? ""),
      });
      setTicketSent(true);
      setTicketOpen(false);
      setMessages((current) => [
        ...current,
        {
          id: nextId("ticket"),
          role: "assistant",
          text: t("ticketSentText"),
          at: nowLabel(locale),
        },
      ]);
    } catch {
      setError(tc("genericError"));
    } finally {
      setLoadingTicket(false);
    }
  }

  return (
    <div ref={rootRef} className="fixed bottom-2.5 right-1 z-50 lg:bottom-3 lg:right-2.5">
      {open && (
        <div
          data-testid="support-chat"
          className="mb-3 flex h-[min(68vh,600px)] w-[min(92vw,380px)] flex-col overflow-hidden rounded-[24px] border border-white/50 bg-white elev-modal"
        >
          <div className="flex items-center gap-3 bg-gradient-to-br from-[#1b1238] via-[#3b1d78] to-[#6d28d9] px-4 py-3 text-white">
            <span className="relative size-10 overflow-hidden rounded-full bg-white/10">
              <Image
                src="/home/robot-avatar.webp"
                alt=""
                fill
                unoptimized
                className="object-cover"
                sizes="40px"
              />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{t("chat.agentName")}</p>
              <p className="flex items-center gap-1.5 text-[11px] leading-tight text-white/80">
                <span className="size-1.5 shrink-0 rounded-full bg-emerald-400" />
                <span>
                  {t("chat.online")} · {t("chat.replyFast")}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={resetChat}
              className="rounded-full p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
              aria-label={t("chat.reset")}
              title={t("chat.reset")}
            >
              <RotateCcw className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
              aria-label={t("chat.close")}
              title={t("chat.close")}
            >
              <X className="size-4" />
            </button>
          </div>

          <button
            type="button"
            data-testid="support-tutorial"
            onClick={() => {
              setOpen(false);
              setTutorialOpen(true);
            }}
            className="ui-lift mx-3 mt-3 flex items-center gap-3 rounded-2xl border border-[rgb(15_23_42_/_0.08)] bg-white px-3 py-2.5 text-left hover:border-brand-200"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[rgb(15_23_42_/_0.08)] bg-brand-50 text-brand-700">
              <CirclePlay className="size-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold text-ink">{t("chat.tutorial")}</span>
              <span className="block truncate text-[11px] text-ink-soft">
                {t("chat.videoTutorial")} · {t("chat.tutorialHint")}
              </span>
            </span>
          </button>

          <div
            ref={scrollerRef}
            className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-[#f4f1fb] px-3 py-3"
          >
            {messages.map((message) => {
              const mine = message.role === "user";
              return (
                <div key={message.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                  <div
                    className={cn(
                      "max-w-[84%] rounded-2xl px-3 py-2 text-sm shadow-sm",
                      mine
                        ? "rounded-br-md bg-[#7C3AED] text-white"
                        : "rounded-bl-md bg-white text-ink"
                    )}
                  >
                    <p className="whitespace-pre-wrap leading-relaxed">{message.text}</p>
                    {message.actions && message.actions.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {message.actions.map((action) => (
                          <Link
                            key={action.href}
                            href={action.href}
                            onClick={() => setOpen(false)}
                            className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 hover:bg-brand-100"
                          >
                            {action.label}
                          </Link>
                        ))}
                      </div>
                    )}
                    <p
                      className={cn(
                        "mt-1 flex items-center justify-end gap-1 text-[10px]",
                        mine ? "text-white/75" : "text-ink-faint"
                      )}
                    >
                      {message.at}
                      {mine && <CheckCheck className="size-3" />}
                    </p>
                  </div>
                </div>
              );
            })}

            {typing && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-md bg-white px-3 py-2 shadow-sm">
                  <span className="chat-typing" aria-label={t("chat.typing")}>
                    <i />
                    <i />
                    <i />
                  </span>
                </div>
              </div>
            )}

            {!typing && chips.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {chips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => send(chip)}
                    className="rounded-full border border-brand-200 bg-white px-3 py-1.5 text-left text-[11px] font-semibold text-brand-700 shadow-sm hover:bg-brand-50"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}

            {ticketOpen && !ticketSent && (
              <form onSubmit={onSubmitTicket} className="space-y-2 rounded-2xl bg-white p-3 shadow-sm">
                <div>
                  <Label htmlFor="ticket-subject">{t("ticketSubject")}</Label>
                  <Input id="ticket-subject" name="subject" required minLength={3} maxLength={200} />
                </div>
                <div>
                  <Label htmlFor="ticket-body">{t("ticketBody")}</Label>
                  <textarea
                    id="ticket-body"
                    name="body"
                    required
                    minLength={10}
                    maxLength={5000}
                    rows={3}
                    className="w-full rounded-xl border border-brand-100 bg-card p-3 text-sm text-ink focus:border-brand-400 focus:outline-2 focus:outline-brand-200"
                  />
                </div>
                {error && (
                  <p role="alert" className="text-sm text-red-600">
                    {error}
                  </p>
                )}
                <Button type="submit" size="sm" disabled={loadingTicket}>
                  {loadingTicket ? tc("loading") : t("sendTicket")}
                </Button>
              </form>
            )}
          </div>

          <form
            className="flex items-center gap-2 border-t border-brand-100 bg-white px-3 py-2.5"
            onSubmit={(e) => {
              e.preventDefault();
              void send(draft);
            }}
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t("chat.composer")}
              maxLength={2000}
              className="h-10 min-w-0 flex-1 rounded-full bg-[#f6f3fc] px-4 text-sm text-ink placeholder:text-ink-faint focus:outline-none"
            />
            <button
              type="submit"
              disabled={!draft.trim() || typing}
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7C3AED] to-[#9333EA] text-white disabled:opacity-50"
              aria-label={t("chat.send")}
            >
              <Send className="size-4" />
            </button>
          </form>
        </div>
      )}

      <TutorialVideoModal open={tutorialOpen} onClose={closeTutorial} />

      <button
        type="button"
        onClick={() => {
          if (!open && messages.length === 0) resetChat();
          setOpen((value) => !value);
        }}
        className="ui-lift snake-ring relative ml-auto flex size-11 items-center justify-center overflow-hidden rounded-full p-[2px] lg:size-12"
        aria-label={t("chat.agentName")}
        aria-expanded={open}
      >
        <span className="snake-ring-trail" aria-hidden />
        <span className="relative z-[1] flex size-10 items-center justify-center rounded-full bg-[#1a1033] text-white lg:size-[44px]">
          {open ? <X className="size-5 lg:size-6" strokeWidth={2.4} /> : <HelpCircle className="size-5 lg:size-6" strokeWidth={2.4} />}
        </span>
      </button>
    </div>
  );
}
