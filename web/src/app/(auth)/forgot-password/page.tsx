"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { AuthEmailField } from "@/components/auth/auth-fields";
import { authClient } from "@/lib/auth-client";

export default function ForgotPasswordPage() {
  const t = useTranslations("auth");
  const tc = useTranslations("common");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await authClient.requestPasswordReset({
        email,
        redirectTo: "/login",
      });
      if (result.error) {
        setError(t("forgotUnavailable"));
        return;
      }
      setSent(true);
    } catch {
      setError(t("forgotUnavailable"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h2 className="text-center text-[1.85rem] font-extrabold tracking-[-0.03em] text-ink">
        {t("forgotTitle")}
      </h2>
      <p className="mx-auto mt-2 max-w-[22rem] text-center text-sm leading-relaxed text-ink-soft">
        {t("forgotSubtitle")}
      </p>

      {sent ? (
        <p className="mt-8 rounded-xl bg-brand-50 px-3 py-3 text-sm text-brand-700">{t("forgotSent")}</p>
      ) : (
        <form onSubmit={onSubmit} className="mt-8 space-y-3.5">
          <AuthEmailField
            id="email"
            label={tc("email")}
            placeholder={tc("email")}
            value={email}
            onChange={setEmail}
          />
          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="auth-cta ui-sheen ui-lift mt-1 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-[#6d28d9] text-[15px] font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:pointer-events-none disabled:opacity-60"
          >
            {loading ? tc("loading") : t("forgotSubmit")}
            {!loading && <ArrowRight className="ui-nudge size-4" />}
          </button>
        </form>
      )}

      <p className="mt-8 text-center text-sm text-ink-soft">
        <Link href="/login" className="font-semibold text-brand-600 hover:text-brand-700">
          {t("backToLogin")}
        </Link>
      </p>
    </div>
  );
}
