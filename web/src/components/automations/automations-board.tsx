"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Bell,
  CheckCircle2,
  Clock,
  Mail,
  Pencil,
  Plus,
  Tag,
  Trash2,
  UserPlus,
  Workflow,
  Zap,
} from "lucide-react";
import { AutomationForm, type AutomationDraft } from "@/components/automations/automation-form";
import { AutomationToggle } from "@/components/automations/toggle";
import { createAutomation, deleteAutomation } from "@/server/automations/actions";
import type { AutomationAction, AutomationTrigger } from "@/server/automations/definitions";
import { cn } from "@/lib/utils";

export type AutomationRow = {
  id: string;
  name: string;
  isEnabled: boolean;
  trigger: AutomationTrigger;
  conditions: Record<string, unknown>;
  actions: AutomationAction[];
};

export type ExecutionRow = {
  id: string;
  status: "pending" | "running" | "completed" | "failed";
  error: string | null;
  createdAt: string;
  automationName: string | null;
};

const TEMPLATE_KEYS = ["nurture", "recover", "appointment", "offer"] as const;

function triggerIcon(type: AutomationTrigger["type"]) {
  switch (type) {
    case "lead_created":
      return UserPlus;
    case "lead_status_changed":
      return Tag;
    case "lead_qualified":
      return Zap;
    default: {
      const exhaustive: never = type;
      return exhaustive;
    }
  }
}

function actionIcon(type: AutomationAction["type"]) {
  switch (type) {
    case "qualify_lead":
      return Zap;
    case "set_status":
      return Tag;
    case "notify":
      return Bell;
    default: {
      const exhaustive: never = type;
      return exhaustive;
    }
  }
}

function templateIcon(key: (typeof TEMPLATE_KEYS)[number]) {
  switch (key) {
    case "nurture":
      return Mail;
    case "recover":
      return UserPlus;
    case "appointment":
      return Clock;
    case "offer":
      return Zap;
    default: {
      const exhaustive: never = key;
      return exhaustive;
    }
  }
}

function conditionsFrom(raw: Record<string, unknown>): AutomationDraft["conditions"] {
  return {
    city: typeof raw.city === "string" ? raw.city : undefined,
    industry: typeof raw.industry === "string" ? raw.industry : undefined,
    hasEmail: typeof raw.hasEmail === "boolean" ? raw.hasEmail : undefined,
    minScore: typeof raw.minScore === "number" ? raw.minScore : undefined,
  };
}

export function AutomationsBoard({
  automations,
  executions,
  locale,
}: {
  automations: AutomationRow[];
  executions: ExecutionRow[];
  locale: string;
}) {
  const t = useTranslations("automations");
  const tl = useTranslations("leads.status");
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string | null>(automations[0]?.id ?? null);
  const [draft, setDraft] = useState<AutomationDraft | null>(null);
  const [showAllTemplates, setShowAllTemplates] = useState(false);
  const [showAllLogs, setShowAllLogs] = useState(false);
  const [busy, setBusy] = useState(false);

  const selected = automations.find((row) => row.id === selectedId) ?? automations[0] ?? null;

  const nodes = useMemo(() => {
    if (!selected) return [];
    const items: Array<{ key: string; title: string; subtitle: string; icon: typeof Zap }> = [
      {
        key: "trigger",
        title: t(`triggerType.${selected.trigger.type}`),
        subtitle: selected.trigger.status
          ? t("triggerStatusValue", { status: tl(selected.trigger.status) })
          : t("trigger"),
        icon: triggerIcon(selected.trigger.type),
      },
    ];
    const conditions = conditionsFrom(selected.conditions);
    if (conditions.city || conditions.industry || conditions.hasEmail || conditions.minScore) {
      items.push({
        key: "conditions",
        title: t("conditions"),
        subtitle: [
          conditions.city,
          conditions.industry,
          conditions.hasEmail ? t("condHasEmail") : null,
          conditions.minScore ? `${t("condMinScore")} ${conditions.minScore}` : null,
        ]
          .filter(Boolean)
          .join(" · "),
        icon: Tag,
      });
    }
    selected.actions.forEach((action, index) => {
      items.push({
        key: `action-${index}`,
        title: t(`actionType.${action.type}`),
        subtitle:
          action.type === "set_status"
            ? tl(action.status)
            : action.type === "notify"
              ? action.title
              : t("actions"),
        icon: actionIcon(action.type),
      });
    });
    return items;
  }, [selected, t, tl]);

  function openCreate() {
    setDraft({
      name: "",
      trigger: { type: "lead_created" },
      conditions: {},
      actions: [{ type: "qualify_lead" }],
    });
  }

  function openEdit(row: AutomationRow, addStep = false) {
    const actions = [...row.actions];
    if (addStep && actions.length < 5) actions.push({ type: "notify", title: "" });
    setDraft({
      id: row.id,
      name: row.name,
      trigger: row.trigger,
      conditions: conditionsFrom(row.conditions),
      actions,
    });
  }

  async function applyTemplate(key: (typeof TEMPLATE_KEYS)[number]) {
    setBusy(true);
    try {
      const templates: Record<(typeof TEMPLATE_KEYS)[number], AutomationDraft> = {
        nurture: {
          name: t("templates.nurture"),
          trigger: { type: "lead_created" },
          conditions: {},
          actions: [
            { type: "qualify_lead" },
            { type: "notify", title: t("templateNotify.nurture") },
          ],
        },
        recover: {
          name: t("templates.recover"),
          trigger: { type: "lead_status_changed", status: "not_interested" },
          conditions: {},
          actions: [{ type: "notify", title: t("templateNotify.recover") }],
        },
        appointment: {
          name: t("templates.appointment"),
          trigger: { type: "lead_status_changed", status: "contacted" },
          conditions: {},
          actions: [{ type: "notify", title: t("templateNotify.appointment") }],
        },
        offer: {
          name: t("templates.offer"),
          trigger: { type: "lead_qualified" },
          conditions: {},
          actions: [
            { type: "set_status", status: "interested" },
            { type: "notify", title: t("templateNotify.offer") },
          ],
        },
      };
      const template = templates[key];
      await createAutomation({
        name: template.name,
        trigger: template.trigger,
        conditions: template.conditions,
        actions: template.actions,
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(id: string) {
    if (!window.confirm(t("confirmDelete"))) return;
    setBusy(true);
    try {
      await deleteAutomation(id);
      if (selectedId === id) setSelectedId(null);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  const visibleLogs = showAllLogs ? executions : executions.slice(0, 4);
  const visibleTemplates = showAllTemplates ? TEMPLATE_KEYS : TEMPLATE_KEYS;

  return (
    <>
      <div className="grid items-stretch gap-3 lg:grid-cols-[minmax(240px,0.56fr)_minmax(0,1fr)]">
        <section className="flex h-full min-w-0 flex-col rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-2 text-base font-bold text-ink">
              <Mail className="size-4 shrink-0 text-brand-600" />
              {t("myAutomations")}
            </h2>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-brand-50 px-3 text-xs font-semibold text-brand-700"
            >
              <Plus className="size-3.5" />
              {t("newAutomation")}
            </button>
          </div>
          {automations.length === 0 ? (
            <p className="text-sm text-ink-faint">{t("empty")}</p>
          ) : (
            <ul className="space-y-2">
              {automations.map((row) => {
                const Icon = triggerIcon(row.trigger.type);
                const selectedRow = selected?.id === row.id;
                return (
                  <li key={row.id}>
                    <div
                      className={cn(
                        "flex items-center gap-2 rounded-2xl border px-3 py-2.5",
                        selectedRow
                          ? "border-brand-300 bg-[#faf8ff]"
                          : "border-transparent bg-surface"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedId(row.id)}
                        className="flex min-w-0 flex-1 items-center gap-2 text-left"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600">
                          <Icon className="size-4" />
                        </span>
                        <span className="truncate text-sm font-semibold text-ink">{row.name}</span>
                      </button>
                      <AutomationToggle automationId={row.id} enabled={row.isEnabled} />
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onDelete(row.id)}
                        className="text-ink-faint hover:text-red-500"
                        aria-label={t("delete")}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="flex h-full min-w-0 flex-col rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="inline-flex items-center gap-2 text-base font-bold text-ink">
              <Workflow className="size-4 text-brand-600" />
              {t("editor")}
            </h2>
            <button
              type="button"
              disabled={!selected}
              onClick={() => selected && openEdit(selected)}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-brand-200 bg-white px-3 text-xs font-semibold text-brand-700 disabled:opacity-50"
            >
              <Pencil className="size-3.5" />
              {t("editFlow")}
            </button>
          </div>

          {!selected ? (
            <p className="text-sm text-ink-faint">{t("emptyEditor")}</p>
          ) : (
            <div className="flex flex-1 flex-col justify-center">
              <div className="flex flex-wrap items-center justify-center gap-2">
                {nodes.map((node, index) => {
                  const Icon = node.icon;
                  return (
                    <div key={node.key} className="flex items-center gap-2">
                      <article className="w-[7.4rem] rounded-2xl border border-brand-100 bg-white px-2 py-3 text-center shadow-[0_8px_18px_-16px_rgb(76_29_149_/_0.45)]">
                        <Icon className="mx-auto size-5 text-brand-600" />
                        <p className="mt-2 text-[11px] font-bold leading-tight text-ink">{node.title}</p>
                        <p className="mt-1 line-clamp-2 text-[10px] leading-tight text-ink-faint">
                          {node.subtitle}
                        </p>
                      </article>
                      {index < nodes.length - 1 && (
                        <span className="text-lg font-bold text-brand-500">→</span>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="relative mx-auto mt-4 h-10 w-[min(100%,28rem)]">
                <div className="absolute inset-x-8 top-0 h-8 rounded-b-[28px] border-x-2 border-b-2 border-brand-300" />
                <button
                  type="button"
                  onClick={() => openEdit(selected, true)}
                  className="absolute left-1/2 top-5 flex size-8 -translate-x-1/2 items-center justify-center rounded-full bg-[#7C3AED] text-white shadow-md"
                  aria-label={t("addStep")}
                >
                  <Plus className="size-4" />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      <div className="grid items-stretch gap-3 lg:grid-cols-[minmax(0,1.38fr)_minmax(260px,1fr)]">
        <section className="flex h-full min-w-0 flex-col rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="inline-flex items-center gap-2 text-base font-bold text-ink">
              <Mail className="size-4 text-brand-600" />
              {t("templatesTitle")}
            </h2>
            <button
              type="button"
              onClick={() => setShowAllTemplates((value) => !value)}
              className="text-xs font-semibold text-brand-700"
            >
              {showAllTemplates ? t("viewLess") : `${t("viewAll")} →`}
            </button>
          </div>
          <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-4">
            {visibleTemplates.map((key) => {
              const Icon = templateIcon(key);
              return (
                <button
                  key={key}
                  type="button"
                  disabled={busy}
                  onClick={() => applyTemplate(key)}
                  className="flex min-h-[92px] flex-col items-center justify-center rounded-2xl border border-brand-100 bg-[#faf8ff] px-2 py-3 text-center disabled:opacity-60"
                >
                  <Icon className="size-6 text-brand-600" />
                  <span className="mt-2 text-xs font-semibold leading-tight text-ink">
                    {t(`templates.${key}`)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="flex h-full min-w-0 flex-col rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="inline-flex items-center gap-2 text-base font-bold text-ink">
              <Clock className="size-4 text-brand-600" />
              {t("recentRuns")}
            </h2>
            <button
              type="button"
              onClick={() => setShowAllLogs((value) => !value)}
              className="text-xs font-semibold text-brand-700"
            >
              {showAllLogs ? t("viewLess") : `${t("fullLog")} →`}
            </button>
          </div>
          {visibleLogs.length === 0 ? (
            <p className="text-sm text-ink-faint">{t("noHistory")}</p>
          ) : (
            <ul className="space-y-2">
              {visibleLogs.map((row) => (
                <li
                  key={row.id}
                  className="flex items-center gap-2 rounded-xl bg-surface px-3 py-2 text-sm"
                >
                  <CheckCircle2
                    className={cn(
                      "size-4 shrink-0",
                      row.status === "completed"
                        ? "text-positive"
                        : row.status === "failed"
                          ? "text-red-500"
                          : "text-brand-500"
                    )}
                  />
                  <span className="min-w-0 flex-1 truncate font-medium text-ink">
                    {row.automationName ?? "—"}
                  </span>
                  <span className="shrink-0 text-[11px] text-ink-faint">
                    {new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "it-IT", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    }).format(new Date(row.createdAt))}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {draft && <AutomationForm draft={draft} onClose={() => setDraft(null)} />}
    </>
  );
}
