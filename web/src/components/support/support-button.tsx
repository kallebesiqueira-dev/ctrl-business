"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  BookOpen,
  Command,
  Search,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { createSupportTicket } from "@/server/support";

const TOPIC_KEYS = [
  "gettingStarted",
  "access",
  "credits",
  "prospecting",
  "campaigns",
  "calendar",
] as const;

export function SupportButton() {
  const t = useTranslations("support");
  const tc = useTranslations("common");
  const pathname = usePathname();
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"hub" | "topics" | "ticket" | "sent">("hub");
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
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
  }, [open]);

  async function onSubmitTicket(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    try {
      await createSupportTicket({
        subject: String(form.get("subject") ?? ""),
        body: String(form.get("body") ?? ""),
      });
      setMode("sent");
    } catch {
      setError(tc("genericError"));
    } finally {
      setLoading(false);
    }
  }

  function focusSearch() {
    setOpen(false);
    const input = document.querySelector<HTMLInputElement>('header input[type="search"]');
    input?.focus();
  }

  return (
    <div ref={rootRef} className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="mb-3 flex max-h-[70vh] w-[min(92vw,340px)] flex-col overflow-hidden rounded-[24px] border border-white/40 bg-white/90 shadow-[0_24px_60px_-24px_rgb(76_29_149_/_0.55)] backdrop-blur-xl">
          <div className="bg-gradient-to-br from-[#1b1238] via-[#3b1d78] to-[#6d28d9] px-5 py-4 text-white">
            <p className="text-sm font-bold">{t("hubTitle")}</p>
            <p className="text-xs text-white/75">{t("hubSubtitle")}</p>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {mode === "hub" && (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={focusSearch}
                  className="flex w-full items-center gap-3 rounded-2xl bg-[#f6f3fc] px-3 py-2.5 text-left text-sm font-medium text-ink hover:bg-brand-50"
                >
                  <Search className="size-4 text-brand-600" />
                  <span className="flex-1">{t("hubSearch")}</span>
                  <kbd className="rounded-md border border-[#e4dcf4] bg-white px-1.5 py-0.5 text-[10px] font-semibold text-ink-faint">
                    ⌘ K
                  </kbd>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    router.push("/app/prospecting");
                  }}
                  className="flex w-full items-center gap-3 rounded-2xl bg-[#f6f3fc] px-3 py-2.5 text-left text-sm font-medium text-ink hover:bg-brand-50"
                >
                  <Sparkles className="size-4 text-brand-600" />
                  {t("hubAi")}
                </button>
                <button
                  type="button"
                  onClick={() => setMode("topics")}
                  className="flex w-full items-center gap-3 rounded-2xl bg-[#f6f3fc] px-3 py-2.5 text-left text-sm font-medium text-ink hover:bg-brand-50"
                >
                  <Command className="size-4 text-brand-600" />
                  {t("hubTips")}
                </button>
                <p className="px-1 pt-1 text-xs text-ink-faint">
                  {t("hubPage", { path: pathname })}
                </p>
                <Link
                  href="/app/help"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-2xl border border-brand-100 px-3 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
                >
                  <BookOpen className="size-4" />
                  {t("helpCenter")}
                </Link>
                <Button size="sm" className="w-full" onClick={() => setMode("ticket")}>
                  <Send className="size-3.5" />
                  {t("contactSupport")}
                </Button>
              </div>
            )}

            {mode === "topics" && (
              <div className="space-y-1.5">
                {TOPIC_KEYS.map((key) => (
                  <div key={key}>
                    <button
                      type="button"
                      onClick={() => setActiveTopic(activeTopic === key ? null : key)}
                      className="w-full rounded-xl bg-surface px-4 py-2.5 text-left text-sm font-medium text-ink transition-colors hover:bg-brand-50"
                    >
                      {t(`topics.${key}.q`)}
                    </button>
                    {activeTopic === key && (
                      <p className="px-4 py-2 text-xs leading-relaxed text-ink-soft">
                        {t(`topics.${key}.a`)}
                      </p>
                    )}
                  </div>
                ))}
                <Button size="sm" variant="ghost" className="mt-2" onClick={() => setMode("hub")}>
                  {t("back")}
                </Button>
              </div>
            )}

            {mode === "ticket" && (
              <form onSubmit={onSubmitTicket} className="space-y-3">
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
                    rows={4}
                    className="w-full rounded-xl border border-brand-100 bg-card p-3 text-sm text-ink focus:border-brand-400 focus:outline-2 focus:outline-brand-200"
                  />
                </div>
                {error && (
                  <p role="alert" className="text-sm text-red-600">
                    {error}
                  </p>
                )}
                <div className="flex gap-2">
                  <Button type="submit" size="sm" disabled={loading}>
                    {loading ? tc("loading") : t("sendTicket")}
                  </Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setMode("hub")}>
                    {t("back")}
                  </Button>
                </div>
              </form>
            )}

            {mode === "sent" && (
              <div className="space-y-3 py-4 text-center">
                <p className="text-sm font-semibold text-ink">{t("ticketSent")}</p>
                <p className="text-xs text-ink-soft">{t("ticketSentText")}</p>
                <Button size="sm" variant="secondary" onClick={() => setMode("hub")}>
                  {t("back")}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          setOpen((value) => !value);
          setMode("hub");
          setActiveTopic(null);
        }}
        className="relative ml-auto flex items-center gap-2 overflow-hidden rounded-full p-[2px] shadow-[0_16px_36px_-16px_rgb(76_29_149_/_0.8)]"
        aria-label={t("hubTitle")}
        aria-expanded={open}
      >
        <span className="ctrl-hub-aura pointer-events-none absolute left-1/2 top-1/2 size-[220%] -translate-x-1/2 -translate-y-1/2 opacity-90" aria-hidden />
        <span className="relative flex items-center gap-2 rounded-full bg-[#140b2e]/90 px-3 py-2 text-white backdrop-blur-md">
          {open ? <X className="size-4" /> : <Sparkles className="size-4 text-violet-200" />}
          <span className="text-xs font-semibold tracking-wide">{t("hubTrigger")}</span>
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-70" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
          </span>
        </span>
      </button>
    </div>
  );
}
