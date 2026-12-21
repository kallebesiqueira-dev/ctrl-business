"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { sendCampaign } from "@/server/campaigns/actions";

export function SendCampaignButton({ campaignId }: { campaignId: string }) {
  const t = useTranslations("campaigns");
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  async function onClick() {
    setLoading(true);
    setNotice(null);
    const res = await sendCampaign(campaignId);
    setLoading(false);
    if (res.ok) {
      setNotice({
        kind: "ok",
        text: t("sentSummary", {
          sent: res.sent,
          skipped: res.skipped,
          failed: res.failed,
        }),
      });
      router.refresh();
    } else {
      setNotice({ kind: "error", text: t(`errors.${res.error}`) });
    }
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <Button size="sm" onClick={onClick} disabled={loading}>
        <Send className="size-3.5" />
        {loading ? t("sendingNow") : t("sendNow")}
      </Button>
      {notice && (
        <p
          role={notice.kind === "error" ? "alert" : "status"}
          className={
            notice.kind === "error"
              ? "rounded-lg bg-red-50 px-3 py-1.5 text-xs text-red-600"
              : "rounded-lg bg-positive-soft px-3 py-1.5 text-xs text-positive"
          }
        >
          {notice.text}
        </p>
      )}
    </div>
  );
}
