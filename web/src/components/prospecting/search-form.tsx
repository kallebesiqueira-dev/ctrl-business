"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { startProspectingSearch } from "@/server/scraper/jobs";

export function ProspectingSearchForm() {
  const t = useTranslations("prospecting");
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setNotice(null);
    const res = await startProspectingSearch(query);
    setLoading(false);
    if (res.ok) {
      setNotice({
        kind: "ok",
        text: res.interpretedBy === "ai" ? t("interpretedByAi") : t("interpretedByRules"),
      });
      setQuery("");
      router.refresh();
    } else {
      setNotice({ kind: "error", text: t(`errors.${res.error}`) });
      if (res.error !== "INVALID_QUERY") router.refresh();
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Sparkles className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-brand-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("placeholder")}
            minLength={3}
            required
            className="h-12 w-full rounded-full border border-brand-100 bg-card pl-11 pr-4 text-sm text-ink placeholder:text-ink-faint focus:border-brand-400 focus:outline-2 focus:outline-brand-200"
          />
        </div>
        <Button type="submit" size="lg" disabled={loading}>
          {loading ? t("starting") : t("start")}
        </Button>
      </div>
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
    </form>
  );
}
