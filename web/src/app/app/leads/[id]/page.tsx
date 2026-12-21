import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, getFormatter } from "next-intl/server";
import { ArrowLeft, Globe, Mail, MapPin, MessageCircle, Phone, Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { LeadStatusSelect } from "@/components/leads/status-select";
import { QualifyButton } from "@/components/leads/qualify-button";
import { FollowUpButton } from "@/components/leads/follow-up-button";
import { NotesEditor } from "@/components/leads/notes-editor";
import { getLeadWithActivities } from "@/server/leads";
import { openConversationForLead } from "@/server/conversations";
import { cn } from "@/lib/utils";

const ACTIVITY_TYPES = [
  "created",
  "status_change",
  "ai_qualification",
  "note",
  "message",
  "appointment",
  "follow_up_suggestion",
];

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = await getTranslations("leads");
  const format = await getFormatter();

  const data = await getLeadWithActivities(id).catch(() => null);
  if (!data) notFound();
  const { lead, activities } = data;

  const contacts = [
    { icon: MapPin, value: [lead.address, lead.city].filter(Boolean).join(", ") },
    { icon: Phone, value: lead.phone },
    { icon: Mail, value: lead.email },
    { icon: Globe, value: lead.website },
  ].filter((c) => c.value);

  return (
    <div className="space-y-4">
      <Link
        href="/app/leads"
        className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="size-4" />
        {t("back")}
      </Link>

      <Card className="p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-ink">{lead.companyName}</h1>
            {lead.industry && <p className="mt-1 text-sm text-ink-soft">{lead.industry}</p>}
            <div className="mt-4 space-y-2">
              {contacts.map(({ icon: Icon, value }) => (
                <p key={value as string} className="flex items-center gap-2 text-sm text-ink-soft">
                  <Icon className="size-4 text-brand-500" />
                  {value}
                </p>
              ))}
              {lead.rating && (
                <p className="flex items-center gap-2 text-sm text-ink-soft">
                  <Star className="size-4 text-amber-500" />
                  {lead.rating} ({lead.reviewCount ?? 0})
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col items-end gap-3">
            <LeadStatusSelect leadId={lead.id} status={lead.status} />
            {lead.score !== null && (
              <span
                className={cn(
                  "rounded-xl px-4 py-2 text-center",
                  lead.score >= 70
                    ? "bg-positive-soft text-positive"
                    : "bg-brand-50 text-brand-700"
                )}
              >
                <span className="block text-2xl font-bold">{lead.score}</span>
                <span className="text-[10px] font-semibold uppercase tracking-wide">
                  {t("scoreCol")}
                </span>
              </span>
            )}
            <p className="text-xs text-ink-faint">
              {t("acquiredAt")}{" "}
              {format.dateTime(lead.acquiredAt, { dateStyle: "medium" })}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-start gap-3 border-t border-brand-100/60 pt-6">
          <QualifyButton leadId={lead.id} />
          <FollowUpButton leadId={lead.id} />
          {lead.email && (
            <form
              action={async () => {
                "use server";
                await openConversationForLead(lead.id, "email");
              }}
            >
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-brand-50 px-5 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-100"
              >
                <Mail className="size-4" />
                {t("contactEmail")}
              </button>
            </form>
          )}
          {lead.phone && (
            <form
              action={async () => {
                "use server";
                await openConversationForLead(lead.id, "whatsapp");
              }}
            >
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-positive-soft px-5 text-sm font-semibold text-positive transition-colors hover:brightness-95"
              >
                <MessageCircle className="size-4" />
                {t("contactWhatsapp")}
              </button>
            </form>
          )}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-ink-soft">
            {t("notes")}
          </h2>
          <NotesEditor leadId={lead.id} initialNotes={lead.notes ?? ""} />
        </Card>

        <Card>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-ink-soft">
            {t("activities")}
          </h2>
          {activities.length === 0 ? (
            <p className="text-sm text-ink-faint">{t("noActivities")}</p>
          ) : (
            <ul className="space-y-3">
              {activities.map((a) => {
                const payload = a.payload as Record<string, unknown>;
                return (
                  <li key={a.id} className="rounded-xl bg-surface px-4 py-3">
                    <p className="text-sm font-semibold text-ink">
                      {ACTIVITY_TYPES.includes(a.type)
                        ? t(`activityType.${a.type}`)
                        : a.type}
                      {a.type === "ai_qualification" && payload.score != null && (
                        <span className="ml-2 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-700">
                          {String(payload.score)}/100
                        </span>
                      )}
                    </p>
                    {typeof payload.summary === "string" && (
                      <p className="mt-1 text-sm text-ink-soft">{payload.summary}</p>
                    )}
                    {a.type === "status_change" && typeof payload.status === "string" && (
                      <p className="mt-1 text-sm text-ink-soft">
                        → {t(`status.${payload.status}`)}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-ink-faint">
                      {format.dateTime(a.createdAt, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
