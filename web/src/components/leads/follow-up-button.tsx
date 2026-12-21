"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { suggestFollowUp } from "@/server/ai/follow-up";

export function FollowUpButton({ leadId }: { leadId: string }) {
  const t = useTranslations("leads");
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  async function onClick() {
    setLoading(true);
    setNotice(null);
    const res = await suggestFollowUp(leadId);
    setLoading(false);
    if (res.ok) {
      setNotice({
        kind: "ok",
        text: `${t("followUpResult", { when: res.when, channel: res.channel })} — ${res.approach}`,
      });
      router.refresh();
    } else {
      setNotice({ kind: "error", text: t(`errors.${res.error}`) });
    }
  }

  return (
    <div className="space-y-2">
      <Button variant="secondary" onClick={onClick} disabled={loading}>
        <Clock className="size-4" />
        {loading ? t("followUpLoading") : t("followUp")}
      </Button>
      {notice && (
        <p
          role={notice.kind === "error" ? "alert" : "status"}
          className={
            notice.kind === "error"
              ? "max-w-md rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
              : "max-w-md rounded-lg bg-positive-soft px-3 py-2 text-sm text-positive"
          }
        >
          {notice.text}
        </p>
      )}
    </div>
  );
}
