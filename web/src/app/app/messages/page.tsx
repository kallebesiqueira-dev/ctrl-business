import Link from "next/link";
import { getTranslations, getFormatter } from "next-intl/server";
import { Mail, MessageCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { listConversations } from "@/server/conversations";

export default async function MessagesPage() {
  const t = await getTranslations("messagesInbox");
  const format = await getFormatter();
  const conversations = await listConversations();

  return (
    <div className="space-y-4">
      <Card className="p-8">
        <h1 className="text-2xl font-bold text-ink">
          {t("title").split(" ").slice(0, 3).join(" ")}{" "}
          <span className="gradient-brand-text">
            {t("title").split(" ").slice(3).join(" ")}
          </span>
        </h1>
        <p className="mt-2 text-sm text-ink-soft">{t("subtitle")}</p>
      </Card>

      <Card className="p-0">
        {conversations.length === 0 ? (
          <p className="p-8 text-sm text-ink-faint">{t("empty")}</p>
        ) : (
          <ul className="divide-y divide-brand-100/40">
            {conversations.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/app/messages/${c.id}`}
                  className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-surface/60"
                >
                  <span
                    className={
                      c.channel === "whatsapp"
                        ? "flex size-10 shrink-0 items-center justify-center rounded-xl bg-positive-soft text-positive"
                        : "flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"
                    }
                  >
                    {c.channel === "whatsapp" ? (
                      <MessageCircle className="size-5" strokeWidth={1.9} />
                    ) : (
                      <Mail className="size-5" strokeWidth={1.9} />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">
                      {c.leadName ?? c.subject ?? "—"}
                    </span>
                    <span className="block truncate text-xs text-ink-faint">
                      {c.leadEmail ?? ""}
                    </span>
                  </span>
                  {c.lastMessageAt && (
                    <span className="shrink-0 text-xs text-ink-faint">
                      {format.dateTime(c.lastMessageAt, {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
