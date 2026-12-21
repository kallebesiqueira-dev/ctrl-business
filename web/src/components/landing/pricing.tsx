import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Check } from "lucide-react";
import { FadeIn } from "./fade-in";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PLAN_KEYS = ["free", "pro", "premium"] as const;
const FEATURE_COUNT: Record<(typeof PLAN_KEYS)[number], number> = {
  free: 5,
  pro: 7,
  premium: 7,
};

export async function PricingSection() {
  const t = await getTranslations("landing.pricing");
  const tc = await getTranslations("common");

  return (
    <section id="pricing" className="px-4 pb-20">
      <div className="mx-auto max-w-5xl">
        <FadeIn>
          <h2 className="text-center text-3xl font-bold text-ink">{t("title")}</h2>
          <p className="mt-2 text-center text-ink-soft">{t("subtitle")}</p>
        </FadeIn>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PLAN_KEYS.map((plan, i) => {
            const highlighted = plan === "pro";
            return (
              <FadeIn key={plan} delay={i * 0.08}>
                <Card
                  className={cn(
                    "relative flex h-full flex-col p-7",
                    highlighted && "gradient-brand text-white shadow-soft"
                  )}
                >
                  {highlighted && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-ink px-3 py-1 text-[11px] font-bold text-white">
                      {tc("mostPopular")}
                    </span>
                  )}
                  <h3 className={cn("text-lg font-bold", highlighted ? "text-white" : "text-ink")}>
                    {t(`${plan}.name`)}
                  </h3>
                  <p className="mt-3 flex items-baseline gap-1">
                    <span className="text-4xl font-bold">{t(`${plan}.price`)}</span>
                    <span className={cn("text-sm", highlighted ? "text-white/75" : "text-ink-faint")}>
                      {plan === "free" ? t("free.duration") : tc("perMonth")}
                    </span>
                  </p>
                  <ul className="mt-6 flex-1 space-y-2.5">
                    {Array.from({ length: FEATURE_COUNT[plan] }, (_, f) => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <Check
                          className={cn(
                            "mt-0.5 size-4 shrink-0",
                            highlighted ? "text-white" : "text-positive"
                          )}
                        />
                        <span className={highlighted ? "text-white/90" : "text-ink-soft"}>
                          {t(`${plan}.features.${f}`)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/register"
                    className={cn(
                      "mt-7 w-full",
                      highlighted
                        ? "inline-flex h-10 items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-brand-700 transition-transform hover:scale-[1.02]"
                        : buttonVariants({ variant: plan === "premium" ? "dark" : "outline" })
                    )}
                  >
                    {t(`${plan}.cta`)}
                  </Link>
                </Card>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}
