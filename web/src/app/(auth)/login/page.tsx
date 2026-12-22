"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import { AuthEmailField, AuthPasswordField } from "@/components/auth/auth-fields";
import { GoogleIcon } from "@/components/brand/google-icon";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const t = useTranslations("auth");
  const tc = useTranslations("common");
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await authClient.signIn.email({
      email,
      password,
      rememberMe: remember,
    });
    setLoading(false);
    if (error) {
      setError(t("errors.invalidCredentials"));
      return;
    }
    router.push("/app");
  }

  return (
    <div>
      <h2 className="text-center text-[1.85rem] font-extrabold tracking-[-0.03em] text-ink">
        {t("loginTitle")}
      </h2>
      <p className="mx-auto mt-2 max-w-[22rem] text-center text-sm leading-relaxed text-ink-soft">
        {t("loginSubtitle")}
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-3.5">
        <AuthEmailField
          id="email"
          label={tc("email")}
          placeholder={tc("email")}
          value={email}
          onChange={setEmail}
        />
        <AuthPasswordField
          id="password"
          label={tc("password")}
          placeholder={tc("password")}
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          showLabel={t("showPassword")}
          hideLabel={t("hidePassword")}
        />

        <div className="flex items-center justify-between gap-3 pt-0.5 text-sm">
          <label className="flex items-center gap-2 text-ink-soft">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="size-4 rounded border-[#d9d3e8] accent-brand-600"
            />
            {t("remember")}
          </label>
          <Link
            href="/forgot-password"
            className="font-medium text-brand-600 transition hover:text-brand-700"
          >
            {t("forgotPassword")}
          </Link>
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="auth-cta mt-1 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl text-[15px] font-semibold text-white shadow-[0_14px_30px_-12px_rgb(109_40_217_/_0.85)] transition hover:brightness-110 hover:shadow-[0_18px_34px_-12px_rgb(109_40_217_/_0.95)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60"
        >
          {loading ? tc("loading") : tc("login")}
          {!loading && <ArrowRight className="size-4" />}
        </button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs text-ink-faint">
        <span className="h-px flex-1 bg-[#ece7f4]" />
        {t("or")}
        <span className="h-px flex-1 bg-[#ece7f4]" />
      </div>

      <button
        type="button"
        className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-2xl border border-[#e4def0] bg-white text-sm font-semibold text-ink shadow-[0_8px_20px_-16px_rgb(76_29_149_/_0.45)] transition hover:border-brand-200 hover:bg-[#fcfbff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        onClick={() => authClient.signIn.social({ provider: "google", callbackURL: "/app" })}
      >
        <GoogleIcon className="size-[18px]" />
        {t("google")}
      </button>

      <p className="mt-8 text-center text-sm text-ink-soft">
        {t("noAccount")}{" "}
        <Link href="/register" className="font-semibold text-brand-600 hover:text-brand-700">
          {t("registerNow")}
        </Link>
      </p>
    </div>
  );
}
