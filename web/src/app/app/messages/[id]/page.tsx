import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, getFormatter } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Composer } from "@/components/messages/composer";
import { getConversationThread } from "@/server/conversations";
import { cn } from "@/lib/utils";

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = await getTranslations("messagesInbox");
  const format = await getFormatter();

  const thread = await getConversationThread(id).catch(() => null);
  if (!thread) notFound();
  const { conversation, messages } = thread;

  return (
    <div className="space-y-4">
      <Link
        href="/app/messages"
        className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="size-4" />
        {t("backToList")}
      </Link>

      <Card className="p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-ink">
              {conversation.leadName ?? conversation.subject ?? "—"}
            </h1>
            <p className="text-xs text-ink-faint">
              {conversation.channel === "whatsapp"
                ? conversation.leadPhone
                : conversation.leadEmail}
            </p>
          </div>
          {conversation.leadId && (
            <Link
              href={`/app/leads/${conversation.leadId}`}
              className="rounded-full bg-brand-50 px-4 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100"
            >
              Lead →
            </Link>
          )}
        </div>
      </Card>

      <Card>
        {messages.length === 0 ? (
          <p className="text-sm text-ink-faint">{t("noMessages")}</p>
        ) : (
          <ul className="space-y-3">
            {messages.map((m) => (
              <li
                key={m.id}
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-3 text-sm",
                  m.direction === "outbound"
                    ? "gradient-brand ml-auto text-white"
                    : "bg-surface text-ink"
                )}
              >
                <p className="whitespace-pre-wrap">{m.body}</p>
                <p
                  className={cn(
                    "mt-1.5 text-[10px]",
                    m.direction === "outbound" ? "text-white/70" : "text-ink-faint"
                  )}
                >
                  {format.dateTime(m.createdAt, {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                  {" · "}
                  {t(`status.${m.status}`)}
                  {m.aiSuggested && " · ✨"}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <Composer
          conversationId={conversation.id}
          suppressed={Boolean(conversation.leadSuppressed)}
        />
      </Card>
    </div>
  );
}
