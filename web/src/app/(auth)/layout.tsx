import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { BarChart3, CalendarDays, Layers, Mail, Zap } from "lucide-react";
import { AuthBrand } from "@/components/auth/auth-brand";
import { AuthHeroVisual } from "@/components/auth/auth-hero-visual";
import { AuthLanguageSwitcher } from "@/components/auth/auth-language-switcher";

const featureIcons = [Mail, CalendarDays, Zap, Layers, BarChart3] as const;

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
    <div className="auth-shell relative flex min-h-screen overflow-x-hidden bg-[#07051A]">
      <aside className="relative hidden w-[53.5%] flex-col overflow-hidden px-10 pb-8 pt-9 lg:flex xl:px-14">
        <div className="auth-panel-bg pointer-events-none absolute inset-0" aria-hidden />
        <div className="auth-orb pointer-events-none absolute -right-24 top-[-18%] size-[280px] rounded-full" aria-hidden />
        <div className="auth-rim pointer-events-none absolute inset-y-0 right-0 w-24" aria-hidden />
        <div className="auth-streak auth-streak-a pointer-events-none absolute" aria-hidden />
        <div className="auth-streak auth-streak-b pointer-events-none absolute" aria-hidden />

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

        <ul className="relative z-10 mt-2 grid grid-cols-5 gap-2.5">
          {features.map((label, index) => {
            const Icon = featureIcons[index];
            return (
              <li
                key={label}
                className="group flex min-h-[92px] flex-col items-center justify-center gap-2 rounded-[18px] border border-white/14 bg-white/[0.07] px-2 py-3 text-center shadow-[inset_0_1px_0_rgb(255_255_255_/_0.12)] backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:border-violet-300/40 hover:bg-white/[0.12] hover:shadow-[0_12px_30px_-16px_rgb(168_85_247_/_0.8)]"
              >
                <Icon className="size-[22px] text-white/90 transition group-hover:text-violet-200" strokeWidth={1.7} />
                <span className="whitespace-pre-line text-[11px] font-medium leading-tight text-white/88">
                  {label}
                </span>
              </li>
            );
          })}
        </ul>
      </aside>

      <main className="relative z-20 flex min-h-screen flex-1 flex-col bg-white lg:-ml-8 lg:rounded-l-[32px] lg:shadow-[-24px_0_60px_-28px_rgb(15_8_40_/_0.45)]">
        <div className="flex items-center justify-between px-5 pt-5 sm:px-8 lg:justify-end lg:px-10 lg:pt-7">
          <Link href="/" className="lg:hidden">
            <AuthBrand />
          </Link>
          <AuthLanguageSwitcher />
        </div>

        <div className="flex flex-1 items-start justify-center px-5 pb-10 pt-8 sm:px-8 lg:items-center lg:py-8">
          <div className="w-full max-w-[408px]">{children}</div>
        </div>
      </main>
    </div>
  );
}
