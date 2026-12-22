import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { CalendarDays, ChartColumn, Layers, Mail, Zap } from "lucide-react";
import { AuthBrand } from "@/components/auth/auth-brand";
import { AuthHeroVisual } from "@/components/auth/auth-hero-visual";
import { AuthLanguageSwitcher } from "@/components/auth/auth-language-switcher";
import { AmbientWaves } from "@/components/background/ambient-waves";
import { AuthMotion } from "@/components/motion/gsap-page-motion";

const featureIcons = [Mail, CalendarDays, Zap, Layers, ChartColumn] as const;

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getTranslations("auth.sidePanel");
  const features = [
    t("emailMarketing"),
    t("calendar"),
    t("automations"),
    t("segments"),
    t("results"),
  ];

  return (
    <div className="auth-shell relative flex min-h-screen overflow-x-hidden bg-[#f4f2fa]">
      <AmbientWaves variant="auth" />
      <aside className="relative z-[1] hidden w-[53.5%] flex-col overflow-hidden px-10 pb-8 pt-9 lg:flex xl:px-14">
        <div className="auth-panel-bg pointer-events-none absolute inset-0" aria-hidden />

        <Link href="/" className="relative z-10 w-fit">
          <AuthBrand inverted />
        </Link>

        <div className="relative z-10 mt-9 max-w-[34rem]">
          <h1 className="max-w-[27.5rem] text-[2.15rem] font-extrabold leading-[1.12] tracking-[-0.035em] text-white xl:max-w-[31.5rem] xl:text-[2.5rem]">
            {t("titleLead")}{" "}
            <span className="auth-highlight">{t("titleHighlight")}</span>
          </h1>
          <p className="mt-4 max-w-[31rem] text-[15.5px] leading-relaxed text-white/74 xl:text-[16.5px]">
            {t("subtitle")}
          </p>
        </div>

        <div className="relative z-10 mt-4 flex flex-1 items-center justify-center">
          <AuthHeroVisual alt={t("heroAlt")} />
        </div>

        <ul className="relative z-10 mt-2 grid grid-cols-5 gap-3">
          {features.map((label, index) => {
            const Icon = featureIcons[index];
            return (
              <li
                key={label}
                className="auth-feature-pill group flex flex-col items-center justify-center gap-2 px-1 py-2 text-center"
              >
                <Icon
                  className="auth-feature-icon size-[22px] text-white"
                  color="#FFFFFF"
                  strokeWidth={1.75}
                  aria-hidden
                />
                <span className="whitespace-pre-line text-[11px] font-medium leading-tight text-white">
                  {label}
                </span>
              </li>
            );
          })}
        </ul>
      </aside>

      <main className="relative z-[1] flex min-h-screen flex-1 flex-col border-l border-[rgb(15_23_42_/_0.08)] bg-white/94 lg:-ml-8 lg:rounded-l-[32px]">
        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5 pt-5 sm:px-8 lg:justify-end lg:px-10 lg:pt-7">
          <Link href="/" className="lg:hidden">
            <AuthBrand />
          </Link>
          <AuthLanguageSwitcher />
        </div>

        <div className="flex w-full flex-1 items-center justify-center px-8 py-16 sm:px-12 lg:px-16">
          <AuthMotion>
            <div className="mx-auto w-full max-w-[400px]">{children}</div>
          </AuthMotion>
        </div>
      </main>
    </div>
  );
}
