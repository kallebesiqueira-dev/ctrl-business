"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { createAutomation, updateAutomation } from "@/server/automations/actions";
import type { AutomationAction, AutomationTrigger } from "@/server/automations/definitions";

const TRIGGERS = ["lead_created", "lead_status_changed", "lead_qualified"] as const;
const ACTIONS = ["qualify_lead", "set_status", "notify"] as const;
const STATUSES = [
  "new",
  "to_verify",
  "qualified",
  "contacted",
  "interested",
  "negotiation",
  "customer",
  "not_interested",
] as const;

const selectCls =
  "h-11 w-full rounded-xl border border-brand-100 bg-card px-3 text-sm text-ink focus:border-brand-400 focus:outline-2 focus:outline-brand-200";

export type AutomationDraft = {
  id?: string;
  name: string;
  trigger: AutomationTrigger;
  conditions: {
    city?: string;
    industry?: string;
    hasEmail?: boolean;
    minScore?: number;
  };
  actions: AutomationAction[];
};

function emptyAction(type: (typeof ACTIONS)[number]): AutomationAction {
  switch (type) {
    case "qualify_lead":
      return { type: "qualify_lead" };
    case "set_status":
      return { type: "set_status", status: "qualified" };
    case "notify":
      return { type: "notify", title: "" };
    default: {
      const exhaustive: never = type;
      return exhaustive;
    }
  }
}

export function AutomationForm({
  draft,
  onClose,
}: {
  draft: AutomationDraft;
  onClose: () => void;
}) {
  const t = useTranslations("automations");
  const tl = useTranslations("leads.status");
  const tc = useTranslations("common");
  const router = useRouter();
  const [trigger, setTrigger] = useState(draft.trigger.type);
  const [actions, setActions] = useState<AutomationAction[]>(
    draft.actions.length > 0 ? draft.actions : [{ type: "qualify_lead" }]
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const editing = Boolean(draft.id);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);

    const conditions: AutomationDraft["conditions"] = {};
    const city = String(form.get("condCity") ?? "").trim();
    if (city) conditions.city = city;
    const industry = String(form.get("condIndustry") ?? "").trim();
    if (industry) conditions.industry = industry;
    if (form.get("condHasEmail")) conditions.hasEmail = true;
    const minScore = Number(form.get("condMinScore"));
    if (Number.isFinite(minScore) && minScore > 0) conditions.minScore = minScore;

    const triggerStatus = String(form.get("triggerStatus") ?? "");
    const payload = {
      name: String(form.get("name") ?? ""),
      trigger: {
        type: trigger,
        ...(trigger === "lead_status_changed" && triggerStatus
          ? { status: triggerStatus as (typeof STATUSES)[number] }
          : {}),
      },
      conditions,
      actions,
    };

    try {
      if (draft.id) await updateAutomation(draft.id, payload);
      else await createAutomation(payload);
      onClose();
      router.refresh();
    } catch {
      setError(tc("genericError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#2d0e5e]/40 p-3 sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="automation-modal-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[24px] bg-white p-5 shadow-[0_24px_60px_-28px_rgb(76_29_149_/_0.55)]"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 id="automation-modal-title" className="text-sm font-bold text-ink">
            {editing ? t("editAutomation") : t("newAutomation")}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-ink-faint hover:text-ink"
            aria-label={t("cancel")}
          >
            <X className="size-4" />
          </button>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <Label htmlFor="a-name">{t("name")}</Label>
            <Input id="a-name" name="name" required maxLength={150} defaultValue={draft.name} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="a-trigger">{t("trigger")}</Label>
              <select
                id="a-trigger"
                value={trigger}
                onChange={(e) => setTrigger(e.target.value as (typeof TRIGGERS)[number])}
                className={selectCls}
              >
                {TRIGGERS.map((tr) => (
                  <option key={tr} value={tr}>
                    {t(`triggerType.${tr}`)}
                  </option>
                ))}
              </select>
            </div>
            {trigger === "lead_status_changed" && (
              <div>
                <Label htmlFor="a-trigger-status">{t("triggerStatus")}</Label>
                <select
                  id="a-trigger-status"
                  name="triggerStatus"
                  defaultValue={draft.trigger.status ?? ""}
                  className={selectCls}
                >
                  <option value="">{t("anyValue")}</option>
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {tl(s)}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <fieldset className="grid gap-3 rounded-xl bg-surface p-4 sm:grid-cols-2">
            <legend className="px-1 text-xs font-bold uppercase tracking-wide text-ink-soft">
              {t("conditions")}
            </legend>
            <div>
              <Label htmlFor="a-city">{t("condCity")}</Label>
              <Input id="a-city" name="condCity" maxLength={100} defaultValue={draft.conditions.city ?? ""} />
            </div>
            <div>
              <Label htmlFor="a-industry">{t("condIndustry")}</Label>
              <Input
                id="a-industry"
                name="condIndustry"
                maxLength={120}
                defaultValue={draft.conditions.industry ?? ""}
              />
            </div>
            <div>
              <Label htmlFor="a-minscore">{t("condMinScore")}</Label>
              <Input
                id="a-minscore"
                name="condMinScore"
                type="number"
                min={0}
                max={100}
                defaultValue={draft.conditions.minScore ?? ""}
              />
            </div>
            <label className="flex items-center gap-2 self-end pb-2 text-sm text-ink-soft">
              <input
                type="checkbox"
                name="condHasEmail"
                defaultChecked={Boolean(draft.conditions.hasEmail)}
                className="size-4 rounded accent-brand-600"
              />
              {t("condHasEmail")}
            </label>
          </fieldset>

          <div className="space-y-3">
            <p className="text-sm font-medium text-ink">{t("actions")}</p>
            {actions.map((action, index) => (
              <div key={`${action.type}-${index}`} className="grid gap-2 rounded-xl border border-brand-100 p-3 sm:grid-cols-[1fr_auto]">
                <div className="grid gap-2 sm:grid-cols-2">
                  <select
                    value={action.type}
                    onChange={(e) => {
                      const next = emptyAction(e.target.value as (typeof ACTIONS)[number]);
                      setActions((current) => current.map((item, i) => (i === index ? next : item)));
                    }}
                    className={selectCls}
                  >
                    {ACTIONS.map((item) => (
                      <option key={item} value={item}>
                        {t(`actionType.${item}`)}
                      </option>
                    ))}
                  </select>
                  {action.type === "set_status" && (
                    <select
                      value={action.status}
                      onChange={(e) =>
                        setActions((current) =>
                          current.map((item, i) =>
                            i === index
                              ? { type: "set_status", status: e.target.value as (typeof STATUSES)[number] }
                              : item
                          )
                        )
                      }
                      className={selectCls}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {tl(s)}
                        </option>
                      ))}
                    </select>
                  )}
                  {action.type === "notify" && (
                    <Input
                      value={action.title}
                      onChange={(e) =>
                        setActions((current) =>
                          current.map((item, i) =>
                            i === index ? { type: "notify", title: e.target.value } : item
                          )
                        )
                      }
                      required
                      maxLength={200}
                      placeholder={t("notifyTitle")}
                    />
                  )}
                </div>
                {actions.length > 1 && (
                  <button
                    type="button"
                    className="self-center text-ink-faint hover:text-red-500"
                    aria-label={t("removeStep")}
                    onClick={() => setActions((current) => current.filter((_, i) => i !== index))}
                  >
                    <Trash2 className="size-4" />
                  </button>
                )}
              </div>
            ))}
            {actions.length < 5 && (
              <button
                type="button"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700"
                onClick={() => setActions((current) => [...current, { type: "notify", title: "" }])}
              >
                <Plus className="size-3.5" />
                {t("addStep")}
              </button>
            )}
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <Button type="submit" disabled={loading}>
              {loading ? tc("loading") : editing ? t("save") : t("create")}
            </Button>
            <Button type="button" variant="ghost" onClick={onClose}>
              {t("cancel")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
