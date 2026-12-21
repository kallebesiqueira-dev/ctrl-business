"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { toggleAutomation } from "@/server/automations/actions";
import { cn } from "@/lib/utils";

export function AutomationToggle({
  automationId,
  enabled,
}: {
  automationId: string;
  enabled: boolean;
}) {
  const t = useTranslations("automations");
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      disabled={isPending}
      onClick={() => startTransition(() => toggleAutomation(automationId, !enabled))}
      className={cn(
        "flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-60",
        enabled ? "bg-positive-soft text-positive" : "bg-surface text-ink-faint"
      )}
    >
      <span
        className={cn(
          "relative h-4 w-7 rounded-full transition-colors",
          enabled ? "bg-positive" : "bg-ink-faint/40"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 size-3 rounded-full bg-white transition-all",
            enabled ? "left-3.5" : "left-0.5"
          )}
        />
      </span>
      {enabled ? t("enabled") : t("disabled")}
    </button>
  );
}
