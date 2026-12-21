"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { sendConversationMessage, suggestReply } from "@/server/conversations";

export function Composer({
  conversationId,
  suppressed,
}: {
  conversationId: string;
  suppressed: boolean;
}) {
  const t = useTranslations("messagesInbox");
  const router = useRouter();
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [suggesting, setSuggesting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (suppressed) {
    return (
      <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
        {t("suppressedNotice")}
      </p>
    );
  }

  async function onSend(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    setError(null);
    const res = await sendConversationMessage(conversationId, body);
    setSending(false);
    if (res.ok) {
      setBody("");
      router.refresh();
    } else {
      setError(t(`errors.${res.error}`));
    }
  }

  async function onSuggest() {
    setSuggesting(true);
    setError(null);
    const res = await suggestReply(conversationId);
    setSuggesting(false);
    if (res.ok) {
      setBody(res.suggestion);
    } else {
      setError(t(`errors.${res.error}`));
    }
  }

  return (
    <form onSubmit={onSend} className="space-y-3">
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={t("composer")}
        rows={4}
        maxLength={10000}
        className="w-full rounded-xl border border-brand-100 bg-card p-4 text-sm text-ink placeholder:text-ink-faint focus:border-brand-400 focus:outline-2 focus:outline-brand-200"
      />
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={sending || !body.trim()}>
          <Send className="size-4" />
          {sending ? t("sending") : t("send")}
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={suggesting}
          onClick={onSuggest}
        >
          <Sparkles className="size-4" />
          {suggesting ? t("suggesting") : t("suggest")}
        </Button>
      </div>
    </form>
  );
}
