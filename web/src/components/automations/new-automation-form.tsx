"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AutomationForm } from "@/components/automations/automation-form";

export function NewAutomationForm() {
  const t = useTranslations("automations");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="size-4" />
        {t("newAutomation")}
      </Button>
      {open && (
        <AutomationForm
          draft={{
            name: "",
            trigger: { type: "lead_created" },
            conditions: {},
            actions: [{ type: "qualify_lead" }],
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
