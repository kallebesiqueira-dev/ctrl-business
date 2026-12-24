"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight } from "lucide-react";
import {
  AuthEmailField,
  AuthPasswordField,
  AuthTextField,
} from "@/components/auth/auth-fields";
import { GoogleIcon } from "@/components/brand/google-icon";
import { authClient } from "@/lib/auth-client";

export default function RegisterPage() {
  const t = useTranslations("auth");
  const tc = useTranslations("common");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError(t("errors.passwordTooShort"));
      return;
    }
    setLoading(true);
    const { error } = await authClient.signUp.email({ name, email, password });
    if (error) {
      setLoading(false);
      setError(error.message ?? t("errors.generic"));
      return;
    }
    // Full navigation: see login page — avoids a suspended router.push
    // right after the auth cookie changes.
    window.location.assign(new URL("/app", window.location.origin).toString());
  }

  return (
    <div>
      <h2 className="text-center text-[1.85rem] font-extrabold tracking-[-0.03em] text-ink">
        {t("registerTitle")}
      </h2>
      <p className="mx-auto mt-2 max-w-[22rem] text-center text-sm leading-relaxed text-ink-soft">
        {t("registerSubtitle")}
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-3.5">
        <AuthTextField
          id="name"
          label={tc("name")}
          placeholder={tc("name")}
          value={name}
          onChange={setName}
          autoComplete="name"
        />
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
          autoComplete="new-password"
          minLength={8}
          showLabel={t("showPassword")}
          hideLabel={t("hidePassword")}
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
          {loading ? tc("loading") : tc("register")}
          {!loading && <ArrowRight className="ui-nudge size-4" />}
        </button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs text-ink-faint">
        <span className="h-px flex-1 bg-[#ece7f4]" />
        {t("or")}
        <span className="h-px flex-1 bg-[#ece7f4]" />
      </div>

      <button
        type="button"
        className="ui-lift inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-2xl border border-[#e4def0] bg-white text-sm font-semibold text-ink hover:border-[#cfc6e4] hover:bg-[#fcfbff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        onClick={() => authClient.signIn.social({ provider: "google", callbackURL: "/app" })}
      >
        <GoogleIcon className="size-[18px]" />
        {t("google")}
      </button>

      <p className="mt-8 text-center text-sm text-ink-soft">
        {t("haveAccount")}{" "}
        <Link href="/login" className="font-semibold text-brand-600 hover:text-brand-700">
          {tc("login")}
        </Link>
      </p>
    </div>
  );
}
