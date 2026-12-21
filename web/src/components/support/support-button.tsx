"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { HelpCircle, X, BookOpen, Send } from "lucide-react";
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
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"topics" | "ticket" | "sent">("topics");
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(!open);
          setMode("topics");
          setActiveTopic(null);
        }}
        className="gradient-brand fixed bottom-6 right-6 z-50 flex size-13 items-center justify-center rounded-full p-3.5 text-white shadow-soft transition-transform hover:scale-105"
        aria-label={t("title")}
        aria-expanded={open}
      >
        {open ? <X className="size-5" /> : <HelpCircle className="size-6" />}
      </button>

      {open && (
        <div className="fixed bottom-24 right-6 z-50 flex max-h-[70vh] w-80 flex-col overflow-hidden rounded-xl2 bg-card shadow-soft">
          <div className="gradient-brand px-5 py-4 text-white">
            <p className="text-sm font-bold">{t("title")}</p>
            <p className="text-xs text-white/80">{t("subtitle")}</p>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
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

                <div className="space-y-2 pt-3">
                  <Link
                    href="/app/help"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 rounded-xl border border-brand-100 px-4 py-2.5 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50"
                  >
                    <BookOpen className="size-4" />
                    {t("helpCenter")}
                  </Link>
                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() => setMode("ticket")}
                  >
                    <Send className="size-3.5" />
                    {t("contactSupport")}
                  </Button>
                </div>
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
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setMode("topics")}
                  >
                    {t("back")}
                  </Button>
                </div>
              </form>
            )}

            {mode === "sent" && (
              <div className="space-y-3 py-4 text-center">
                <p className="text-2xl">✅</p>
                <p className="text-sm font-semibold text-ink">{t("ticketSent")}</p>
                <p className="text-xs text-ink-soft">{t("ticketSentText")}</p>
                <Button size="sm" variant="secondary" onClick={() => setMode("topics")}>
                  {t("back")}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
