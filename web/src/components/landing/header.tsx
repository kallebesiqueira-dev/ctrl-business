import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/brand/logo";
import { LanguageSwitcher } from "@/components/language-switcher";
import { buttonVariants } from "@/components/ui/button";

export async function LandingHeader() {
  const tc = await getTranslations("common");

  return (
    <header className="sticky top-0 z-40 border-b border-brand-100/60 bg-surface/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/">
          <Logo />
        </Link>
        <div className="flex items-center gap-3">
          <LanguageSwitcher className="hidden sm:inline-flex" />
          <Link
            href="/login"
            className="text-sm font-semibold text-ink-soft transition-colors hover:text-ink"
          >
            {tc("login")}
          </Link>
          <Link href="/register" className={buttonVariants({ size: "sm" })}>
            {tc("getStarted")}
          </Link>
        </div>
      </div>
    </header>
  );
}
