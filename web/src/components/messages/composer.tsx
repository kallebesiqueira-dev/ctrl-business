"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Paperclip, Send, Smile, Sparkles } from "lucide-react";
import { sendConversationMessage, suggestReply } from "@/server/conversations";

const EMOJIS = ["😀", "👍", "🙏", "✅", "🎉", "📅"];

export function Composer({
  conversationId,
  suppressed,
}: {
  conversationId: string;
  suppressed: boolean;
}) {
  const t = useTranslations("messagesInbox");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [suggesting, setSuggesting] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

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
      setEmojiOpen(false);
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
      inputRef.current?.focus();
    } else {
      setError(t(`errors.${res.error}`));
    }
  }

  function insertEmoji(emoji: string) {
    setBody((value) => `${value}${emoji}`);
    setEmojiOpen(false);
    inputRef.current?.focus();
  }

  return (
    <form onSubmit={onSend} className="space-y-2">
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}
      {notice && (
        <p className="rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-700">{notice}</p>
      )}
      <div className="relative flex items-center gap-1.5 rounded-full border border-brand-100 bg-[#f8f6fd] px-2 py-1.5">
        <button
          type="button"
          onClick={() => setNotice(t("attachUnavailable"))}
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-ink-faint transition hover:bg-white hover:text-ink"
          aria-label={t("attach")}
          title={t("attach")}
        >
          <Paperclip className="size-4" />
        </button>
        <input
          ref={inputRef}
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            setNotice(null);
          }}
          placeholder={t("composer")}
          maxLength={10000}
          className="h-9 min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-ink-faint focus:outline-none"
        />
        <button
          type="button"
          onClick={onSuggest}
          disabled={suggesting}
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-brand-600 transition hover:bg-white disabled:opacity-50"
          aria-label={suggesting ? t("suggesting") : t("suggest")}
          title={suggesting ? t("suggesting") : t("suggest")}
        >
          <Sparkles className="size-4" />
        </button>
        <div className="relative">
          <button
            type="button"
            onClick={() => setEmojiOpen((value) => !value)}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-ink-faint transition hover:bg-white hover:text-ink"
            aria-label={t("emoji")}
            title={t("emoji")}
          >
            <Smile className="size-4" />
          </button>
          {emojiOpen && (
            <div className="absolute bottom-11 right-0 z-20 flex gap-1 rounded-2xl border border-brand-100 bg-white p-2 shadow-[0_12px_28px_-16px_rgb(76_29_149_/_0.45)]">
              {EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => insertEmoji(emoji)}
                  className="flex size-8 items-center justify-center rounded-lg text-base hover:bg-brand-50"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          type="submit"
          disabled={sending || !body.trim()}
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7C3AED] to-[#9333EA] text-white shadow-[0_10px_18px_-10px_rgb(124_58_237_/_0.9)] transition hover:brightness-110 disabled:opacity-50"
          aria-label={sending ? t("sending") : t("send")}
        >
          <Send className="size-4" />
        </button>
      </div>
    </form>
  );
}
