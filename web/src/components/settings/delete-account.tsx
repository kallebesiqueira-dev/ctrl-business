"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteAccount } from "@/server/privacy";

export function DeleteAccountSection() {
  const t = useTranslations("settings.privacy");
  const confirmWord = t("deleteConfirmWord");
  const [confirming, setConfirming] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onDelete() {
    setLoading(true);
    setError(null);
    const res = await deleteAccount();
    // On success deleteAccount redirects; reaching here means failure.
    setLoading(false);
    if (res && !res.ok) setError(t(`deleteErrors.${res.error}`));
  }

  if (!confirming) {
    return (
      <Button
        variant="outline"
        className="border-red-200 text-red-600 hover:border-red-400 hover:text-red-700"
        onClick={() => setConfirming(true)}
      >
        <Trash2 className="size-4" />
        {t("deleteAccount")}
      </Button>
    );
  }

  return (
    <div className="space-y-3 rounded-xl border border-red-200 bg-red-50/50 p-4">
      <p className="text-sm font-semibold text-red-700">{t("deleteWarningTitle")}</p>
      <p className="text-sm text-red-600">{t("deleteWarningText")}</p>
      <input
        value={confirmText}
        onChange={(e) => setConfirmText(e.target.value)}
        placeholder={confirmWord}
        className="h-10 w-full max-w-xs rounded-xl border border-red-200 bg-white px-3 text-sm focus:border-red-400 focus:outline-none"
        aria-label={t("deleteConfirmLabel")}
      />
      {error && (
        <p role="alert" className="text-sm font-semibold text-red-700">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="button"
          disabled={confirmText !== confirmWord || loading}
          onClick={onDelete}
          className="rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-40"
        >
          {loading ? "…" : t("deleteForever")}
        </button>
        <Button variant="ghost" onClick={() => setConfirming(false)}>
          {t("deleteCancel")}
        </Button>
      </div>
    </div>
  );
}
