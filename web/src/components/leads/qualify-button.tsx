"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { qualifyLead } from "@/server/ai/qualify";

export function QualifyButton({ leadId }: { leadId: string }) {
  const t = useTranslations("leads");
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  async function onClick() {
    setLoading(true);
    setNotice(null);
    const res = await qualifyLead(leadId);
    setLoading(false);
    if (res.ok) {
      setNotice({ kind: "ok", text: t("qualified", { score: res.score }) });
      router.refresh();
    } else {
      setNotice({ kind: "error", text: t(`errors.${res.error}`) });
    }
  }

  return (
    <div className="space-y-2">
      <Button onClick={onClick} disabled={loading}>
        <Sparkles className="size-4" />
        {loading ? t("qualifying") : t("qualify")}
      </Button>
      {notice && (
        <p
          role={notice.kind === "error" ? "alert" : "status"}
          className={
            notice.kind === "error"
              ? "rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
              : "rounded-lg bg-positive-soft px-3 py-2 text-sm text-positive"
          }
        >
          {notice.text}
        </p>
      )}
    </div>
  );
}
