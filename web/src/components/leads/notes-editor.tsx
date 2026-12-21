"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { updateLeadNotes } from "@/server/leads";

export function NotesEditor({
  leadId,
  initialNotes,
}: {
  leadId: string;
  initialNotes: string;
}) {
  const t = useTranslations("leads");
  const [notes, setNotes] = useState(initialNotes);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-3">
      <textarea
        value={notes}
        onChange={(e) => {
          setNotes(e.target.value);
          setSaved(false);
        }}
        rows={5}
        maxLength={5000}
        className="w-full rounded-xl border border-brand-100 bg-card p-4 text-sm text-ink placeholder:text-ink-faint focus:border-brand-400 focus:outline-2 focus:outline-brand-200"
      />
      <div className="flex items-center gap-3">
        <Button
          variant="secondary"
          size="sm"
          disabled={isPending || saved}
          onClick={() =>
            startTransition(async () => {
              await updateLeadNotes(leadId, notes);
              setSaved(true);
            })
          }
        >
          {t("saveNotes")}
        </Button>
        {saved && <span className="text-xs text-positive">✓</span>}
      </div>
    </div>
  );
}
