"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { createAutomation } from "@/server/automations/actions";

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

export function NewAutomationForm() {
  const t = useTranslations("automations");
  const tl = useTranslations("leads.status");
  const tc = useTranslations("common");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [trigger, setTrigger] = useState<(typeof TRIGGERS)[number]>("lead_created");
  const [action, setAction] = useState<(typeof ACTIONS)[number]>("qualify_lead");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const form = new FormData(e.currentTarget);

    const conditions: Record<string, unknown> = {};
    const city = String(form.get("condCity") ?? "").trim();
    if (city) conditions.city = city;
    const industry = String(form.get("condIndustry") ?? "").trim();
    if (industry) conditions.industry = industry;
    if (form.get("condHasEmail")) conditions.hasEmail = true;
    const minScore = Number(form.get("condMinScore"));
    if (Number.isFinite(minScore) && minScore > 0) conditions.minScore = minScore;

    const triggerStatus = String(form.get("triggerStatus") ?? "");
    const actionPayload =
      action === "set_status"
        ? { type: "set_status" as const, status: String(form.get("actionStatus")) as (typeof STATUSES)[number] }
        : action === "notify"
          ? { type: "notify" as const, title: String(form.get("notifyTitle") ?? "") }
          : { type: "qualify_lead" as const };

    try {
      await createAutomation({
        name: String(form.get("name") ?? ""),
        trigger: {
          type: trigger,
          ...(trigger === "lead_status_changed" && triggerStatus
            ? { status: triggerStatus as (typeof STATUSES)[number] }
            : {}),
        },
        conditions,
        actions: [actionPayload],
      });
      setOpen(false);
      router.refresh();
    } catch {
      setError(tc("genericError"));
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)}>
        <Plus className="size-4" />
        {t("newAutomation")}
      </Button>
    );
  }

  return (
    <Card className="w-full p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-bold text-ink">{t("newAutomation")}</h3>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-ink-faint hover:text-ink"
          aria-label={t("cancel")}
        >
          <X className="size-4" />
        </button>
      </div>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <Label htmlFor="a-name">{t("name")}</Label>
          <Input id="a-name" name="name" required maxLength={150} />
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
              <select id="a-trigger-status" name="triggerStatus" className={selectCls}>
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
            <Input id="a-city" name="condCity" maxLength={100} />
          </div>
          <div>
            <Label htmlFor="a-industry">{t("condIndustry")}</Label>
            <Input id="a-industry" name="condIndustry" maxLength={120} />
          </div>
          <div>
            <Label htmlFor="a-minscore">{t("condMinScore")}</Label>
            <Input id="a-minscore" name="condMinScore" type="number" min={0} max={100} />
          </div>
          <label className="flex items-center gap-2 self-end pb-2 text-sm text-ink-soft">
            <input
              type="checkbox"
              name="condHasEmail"
              className="size-4 rounded accent-brand-600"
            />
            {t("condHasEmail")}
          </label>
        </fieldset>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="a-action">{t("actions")}</Label>
            <select
              id="a-action"
              value={action}
              onChange={(e) => setAction(e.target.value as (typeof ACTIONS)[number])}
              className={selectCls}
            >
              {ACTIONS.map((a) => (
                <option key={a} value={a}>
                  {t(`actionType.${a}`)}
                </option>
              ))}
            </select>
          </div>
          {action === "set_status" && (
            <div>
              <Label htmlFor="a-action-status">{t("actionType.set_status")}</Label>
              <select id="a-action-status" name="actionStatus" required className={selectCls}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {tl(s)}
                  </option>
                ))}
              </select>
            </div>
          )}
          {action === "notify" && (
            <div>
              <Label htmlFor="a-notify-title">{t("notifyTitle")}</Label>
              <Input id="a-notify-title" name="notifyTitle" required maxLength={200} />
            </div>
          )}
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
        <div className="flex gap-2">
          <Button type="submit" disabled={loading}>
            {loading ? tc("loading") : t("create")}
          </Button>
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            {t("cancel")}
          </Button>
        </div>
      </form>
    </Card>
  );
}
