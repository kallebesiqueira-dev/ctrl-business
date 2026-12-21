"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { GoogleIcon } from "@/components/brand/google-icon";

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
      <div className="mb-8 hidden lg:block">
        <Logo />
      </div>
      <h2 className="text-2xl font-bold text-ink">{t("loginTitle")}</h2>
      <p className="mt-2 text-sm text-ink-soft">{t("loginSubtitle")}</p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <div>
          <Label htmlFor="email">{tc("email")}</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="password">{tc("password")}</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-ink-soft">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="size-4 rounded accent-brand-600"
            />
            {t("remember")}
          </label>
          <Link href="/forgot-password" className="font-medium text-brand-600 hover:text-brand-700">
            {t("forgotPassword")}
          </Link>
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? tc("loading") : tc("login")}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs text-ink-faint">
        <span className="h-px flex-1 bg-brand-100" />
        {t("or")}
        <span className="h-px flex-1 bg-brand-100" />
      </div>

      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full"
        onClick={() => authClient.signIn.social({ provider: "google", callbackURL: "/app" })}
      >
        <GoogleIcon className="size-4" />
        {t("google")}
      </Button>

      <p className="mt-8 text-center text-sm text-ink-soft">
        {t("noAccount")}{" "}
        <Link href="/register" className="font-semibold text-brand-600 hover:text-brand-700">
          {t("registerNow")}
        </Link>
      </p>
    </div>
  );
}
