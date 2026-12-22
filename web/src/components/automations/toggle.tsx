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
      aria-label={enabled ? t("enabled") : t("disabled")}
      disabled={isPending}
      onClick={(event) => {
        event.stopPropagation();
        startTransition(() => toggleAutomation(automationId, !enabled));
      }}
      className={cn(
        "relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-60",
        enabled ? "bg-positive" : "bg-ink-faint/35"
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 size-5 rounded-full bg-white shadow-sm transition-transform",
          enabled ? "left-5" : "left-0.5"
        )}
      />
    </button>
  );
}
