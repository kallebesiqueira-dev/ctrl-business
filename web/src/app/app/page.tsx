import { headers } from "next/headers";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Sparkles, MessageCircle, Mail, Zap, ArrowRight } from "lucide-react";
import { getAuth } from "@/lib/auth";
import { Card } from "@/components/ui/card";

/*
  Home (FASE 2 will expand this with live data).
  No fake metrics are shown — only real session data and quick actions.
*/
export default async function HomePage() {
  const session = (await getAuth().api.getSession({ headers: await headers() }))!;
  const t = await getTranslations("app");
  const nav = await getTranslations("nav");
  const firstName = session.user.name.split(" ")[0];

  const quickActions = [
    { label: nav("prospecting"), href: "/app/prospecting", icon: Sparkles },
    { label: nav("messages"), href: "/app/messages", icon: MessageCircle },
    { label: nav("emailMarketing"), href: "/app/email-marketing", icon: Mail },
    { label: nav("automations"), href: "/app/automations", icon: Zap },
  ];

  return (
    <div className="space-y-4">
      <Card className="relative overflow-hidden p-8">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(45% 80% at 85% 20%, rgb(168 85 247 / 0.12) 0%, transparent 70%)",
          }}
        />
        <p className="text-sm font-medium text-brand-600">
          👋 {t("welcome", { name: firstName })}
        </p>
        <h1 className="mt-2 max-w-xl text-3xl font-bold leading-tight text-ink">
          {t("heroTitle")}
        </h1>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-soft">
          {t("heroSubtitle")}
        </p>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {quickActions.map(({ label, href, icon: Icon }) => (
          <Link key={href} href={href} className="group">
            <Card className="flex h-full items-center gap-4 p-5 transition-shadow hover:shadow-soft">
              <span className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Icon className="size-5" strokeWidth={1.9} />
              </span>
              <span className="flex-1 text-sm font-semibold text-ink">
                {label}
              </span>
              <ArrowRight className="size-4 text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-brand-600" />
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
