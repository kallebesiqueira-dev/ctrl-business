"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SegmentForm } from "@/components/segments/segment-form";

export function NewSegmentForm() {
  const t = useTranslations("segments");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="size-4" />
        {t("newSegment")}
      </Button>
      {open && (
        <SegmentForm
          draft={{ name: "", description: "", filter: {} }}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
