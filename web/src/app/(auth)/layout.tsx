import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Mail, CalendarDays, Zap, Filter, BarChart3 } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { LanguageSwitcher } from "@/components/language-switcher";

const featureIcons = [Mail, CalendarDays, Zap, Filter, BarChart3] as const;

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getTranslations("auth.sidePanel");
  const nav = await getTranslations("nav");
  const features = [
    nav("emailMarketing"),
    nav("calendar"),
    nav("automations"),
    nav("segments"),
    nav("results"),
  ];

  return (
    <div className="flex min-h-screen">
      {/* Brand panel — hidden on mobile for a true mobile experience */}
      <aside className="relative hidden w-[46%] flex-col justify-between overflow-hidden bg-brand-950 p-10 lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-80"
          style={{
            background:
              "radial-gradient(60% 50% at 20% 10%, rgb(124 58 237 / 0.45) 0%, transparent 70%), radial-gradient(50% 40% at 90% 90%, rgb(168 85 247 / 0.35) 0%, transparent 70%)",
          }}
        />
        <Link href="/" className="relative z-10">
          <Logo light />
        </Link>
        <div className="relative z-10">
          <h1 className="max-w-md text-3xl font-bold leading-tight text-white">
            {t("title")}
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/70">
            {t("subtitle")}
          </p>
        </div>
        <ul className="relative z-10 flex flex-wrap gap-2">
          {features.map((label, i) => {
            const Icon = featureIcons[i];
            return (
              <li
                key={label}
                className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs font-medium text-white/90 backdrop-blur"
              >
                <Icon className="size-3.5" />
                {label}
              </li>
            );
          })}
        </ul>
      </aside>

      {/* Form panel */}
      <main className="relative flex flex-1 flex-col items-center justify-center bg-card px-6 py-12">
        <div className="absolute right-6 top-6">
          <LanguageSwitcher />
        </div>
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-8 inline-block lg:hidden">
            <Logo />
          </Link>
          {children}
        </div>
      </main>
    </div>
  );
}
