import { getTranslations, getFormatter } from "next-intl/server";
import { Trash2, Zap } from "lucide-react";
import { Card } from "@/components/ui/card";
import { NewAutomationForm } from "@/components/automations/new-automation-form";
import { AutomationToggle } from "@/components/automations/toggle";
import {
  listAutomations,
  listRecentExecutions,
  deleteAutomation,
} from "@/server/automations/actions";
import { triggerSchema, actionSchema } from "@/server/automations/definitions";
import { cn } from "@/lib/utils";
import { z } from "zod";

export default async function AutomationsPage() {
  const t = await getTranslations("automations");
  const format = await getFormatter();
  const [automations, executions] = await Promise.all([
    listAutomations(),
    listRecentExecutions(),
  ]);

  return (
    <div className="space-y-4">
      <Card className="p-8">
        <h1 className="text-2xl font-bold text-ink">
          {t("title").split(" ")[0]}{" "}
          <span className="gradient-brand-text">
            {t("title").split(" ").slice(1).join(" ")}
          </span>
        </h1>
        <p className="mt-2 text-sm text-ink-soft">{t("subtitle")}</p>
      </Card>

      <div className="flex justify-end">
        <NewAutomationForm />
      </div>

      <Card className="p-0">
        {automations.length === 0 ? (
          <p className="p-8 text-sm text-ink-faint">{t("empty")}</p>
        ) : (
          <ul className="divide-y divide-brand-100/40">
            {automations.map((a) => {
              const trigger = triggerSchema.safeParse(a.trigger);
              const actions = z.array(actionSchema).safeParse(a.actions);
              return (
                <li key={a.id} className="flex flex-wrap items-center gap-4 px-6 py-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <Zap className="size-5" strokeWidth={1.9} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{a.name}</p>
                    <p className="truncate text-xs text-ink-faint">
                      {trigger.success && t(`triggerType.${trigger.data.type}`)}
                      {actions.success &&
                        actions.data.map((act) => (
                          <span key={act.type}> → {t(`actionType.${act.type}`)}</span>
                        ))}
                    </p>
                  </div>
                  <AutomationToggle automationId={a.id} enabled={a.isEnabled} />
                  <form
                    action={async () => {
                      "use server";
                      await deleteAutomation(a.id);
                    }}
                  >
                    <button
                      type="submit"
                      className="text-ink-faint transition-colors hover:text-red-500"
                      aria-label={t("delete")}
                      title={t("delete")}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </form>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card>
        <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-ink-soft">
          {t("history")}
        </h2>
        {executions.length === 0 ? (
          <p className="text-sm text-ink-faint">{t("noHistory")}</p>
        ) : (
          <ul className="space-y-2">
            {executions.map((e) => (
              <li
                key={e.id}
                className="flex items-center gap-3 rounded-xl bg-surface px-4 py-2.5 text-sm"
              >
                <span className="min-w-0 flex-1 truncate text-ink">
                  {e.automationName ?? "—"}
                </span>
                <span className="text-xs text-ink-faint">
                  {format.dateTime(e.createdAt, {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                    e.status === "completed"
                      ? "bg-positive-soft text-positive"
                      : e.status === "failed"
                        ? "bg-red-50 text-red-600"
                        : "bg-brand-50 text-brand-700"
                  )}
                >
                  {t(`execStatus.${e.status}`)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
