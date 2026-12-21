import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  Search,
  ScanSearch,
  BadgeCheck,
  Send,
  TrendingUp,
  MapPin,
  Target,
  MessageCircle,
  Filter,
  BarChart3,
  Bot,
  Globe,
  Mail,
  Clock,
  Megaphone,
  ArrowRight,
} from "lucide-react";
import { FadeIn } from "./fade-in";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

export async function Hero() {
  const t = await getTranslations("landing.hero");
  const tc = await getTranslations("common");

  return (
    <section className="relative overflow-hidden px-4 pb-20 pt-20 text-center">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(50% 45% at 50% 0%, rgb(124 58 237 / 0.14) 0%, transparent 70%)",
        }}
      />
      <FadeIn className="relative mx-auto max-w-3xl">
        <span className="inline-block rounded-full bg-brand-50 px-4 py-1.5 text-xs font-semibold text-brand-700">
          ✨ {t("badge")}
        </span>
        <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-ink md:text-5xl">
          {t("title").split(". ").map((part, i, arr) => (
            <span key={i} className={i === arr.length - 1 ? "gradient-brand-text" : undefined}>
              {part}
              {i < arr.length - 1 ? ". " : ""}
            </span>
          ))}
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-ink-soft">
          {t("subtitle")}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/register" className={buttonVariants({ size: "lg" })}>
            {tc("getStarted")}
          </Link>
          <Link href="#how" className={buttonVariants({ variant: "outline", size: "lg" })}>
            {tc("seeHow")}
          </Link>
        </div>
      </FadeIn>
    </section>
  );
}

const FLOW_ICONS = [Search, ScanSearch, BadgeCheck, Send, TrendingUp] as const;
const FLOW_KEYS = ["search", "identify", "qualify", "contact", "convert"] as const;

export async function FlowSection() {
  const t = await getTranslations("landing.flow");

  return (
    <section className="px-4 pb-20">
      <FadeIn className="mx-auto max-w-5xl">
        <Card className="p-8 md:p-10">
          <h2 className="text-center text-2xl font-bold text-ink">{t("title")}</h2>
          <p className="mt-2 text-center text-sm text-ink-soft">{t("subtitle")}</p>
          <ol className="mt-8 flex flex-col items-stretch gap-2 md:flex-row md:items-center">
            {FLOW_KEYS.map((key, i) => {
              const Icon = FLOW_ICONS[i];
              const last = i === FLOW_KEYS.length - 1;
              return (
                <li key={key} className="flex flex-1 items-center gap-2">
                  <div className="flex flex-1 flex-col items-center gap-2 rounded-xl2 bg-surface px-3 py-4 text-center">
                    <span
                      className={
                        last
                          ? "flex size-10 items-center justify-center rounded-xl bg-positive-soft text-positive"
                          : "gradient-brand flex size-10 items-center justify-center rounded-xl text-white"
                      }
                    >
                      <Icon className="size-5" strokeWidth={1.9} />
                    </span>
                    <span className="text-xs font-semibold text-ink">
                      {t(`steps.${key}`)}
                    </span>
                  </div>
                  {!last && (
                    <ArrowRight className="hidden size-4 shrink-0 text-brand-300 md:block" />
                  )}
                </li>
              );
            })}
          </ol>
        </Card>
      </FadeIn>
    </section>
  );
}

export async function HowItWorks() {
  const t = await getTranslations("landing.how");
  const steps = [0, 1, 2, 3] as const;

  return (
    <section id="how" className="px-4 pb-20">
      <div className="mx-auto max-w-5xl">
        <FadeIn>
          <h2 className="text-center text-3xl font-bold text-ink">{t("title")}</h2>
          <p className="mt-2 text-center text-ink-soft">{t("subtitle")}</p>
        </FadeIn>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((i) => (
            <FadeIn key={i} delay={i * 0.08}>
              <Card className="h-full">
                <span className="gradient-brand-text text-3xl font-bold">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-semibold text-ink">{t(`steps.${i}.title`)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  {t(`steps.${i}.text`)}
                </p>
              </Card>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}

const AGENT_ICONS = [Search, BadgeCheck, Globe, Mail, Clock, Megaphone] as const;

export async function AgentsSection() {
  const t = await getTranslations("landing.agents");
  const items = [0, 1, 2, 3, 4, 5] as const;

  return (
    <section className="px-4 pb-20">
      <div className="mx-auto max-w-5xl">
        <FadeIn>
          <h2 className="text-center text-3xl font-bold text-ink">{t("title")}</h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-ink-soft">
            {t("subtitle")}
          </p>
        </FadeIn>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((i) => {
            const Icon = AGENT_ICONS[i];
            return (
              <FadeIn key={i} delay={i * 0.06}>
                <Card className="h-full transition-shadow hover:shadow-soft">
                  <div className="flex items-center gap-3">
                    <span className="relative flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                      <Icon className="size-5" strokeWidth={1.9} />
                      <Bot className="absolute -right-1.5 -top-1.5 size-4 rounded-full bg-ink p-0.5 text-white" />
                    </span>
                    <h3 className="text-sm font-bold text-ink">{t(`items.${i}.name`)}</h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                    {t(`items.${i}.text`)}
                  </p>
                </Card>
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const FEATURE_SECTIONS = [
  { key: "maps", icon: MapPin },
  { key: "qualification", icon: Target },
  { key: "communication", icon: MessageCircle },
  { key: "segments", icon: Filter },
  { key: "results", icon: BarChart3 },
] as const;

export async function FeatureSections() {
  const t = await getTranslations("landing");

  return (
    <section className="px-4 pb-20">
      <div className="mx-auto grid max-w-5xl gap-4 md:grid-cols-2">
        {FEATURE_SECTIONS.map(({ key, icon: Icon }, i) => (
          <FadeIn key={key} delay={i * 0.05} className={i === 0 ? "md:col-span-2" : undefined}>
            <Card className="h-full p-8">
              <span className="gradient-brand flex size-11 items-center justify-center rounded-xl text-white">
                <Icon className="size-5" strokeWidth={1.9} />
              </span>
              <h3 className="mt-4 text-xl font-bold text-ink">{t(`${key}.title`)}</h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
                {t(`${key}.text`)}
              </p>
            </Card>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}

export async function FinalCta() {
  const t = await getTranslations("landing.finalCta");

  return (
    <section className="px-4 pb-20">
      <FadeIn className="mx-auto max-w-5xl">
        <div className="gradient-brand relative overflow-hidden rounded-xl2 p-10 text-center text-white md:p-14">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(50% 60% at 80% 10%, rgb(255 255 255 / 0.15) 0%, transparent 70%)",
            }}
          />
          <h2 className="relative text-3xl font-bold">{t("title")}</h2>
          <p className="relative mt-3 text-white/85">{t("subtitle")}</p>
          <Link
            href="/register"
            className="relative mt-7 inline-flex h-12 items-center rounded-full bg-white px-8 text-[15px] font-semibold text-brand-700 shadow-soft transition-transform hover:scale-[1.03]"
          >
            {t("cta")}
          </Link>
        </div>
      </FadeIn>
    </section>
  );
}
