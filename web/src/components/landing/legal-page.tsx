import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/brand/logo";

export async function LegalPage({ kind }: { kind: "privacy" | "terms" }) {
  const t = await getTranslations("legal");
  const title = kind === "privacy" ? t("privacyTitle") : t("termsTitle");
  const lead = kind === "privacy" ? t("privacyLead") : t("termsLead");
  const body = (kind === "privacy" ? t.raw("privacyBody") : t.raw("termsBody")) as string[];

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-6 py-12">
      <Link href="/" className="mb-10 inline-flex w-fit">
        <Logo />
      </Link>
      <h1 className="text-4xl font-black tracking-tight text-ink">{title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-ink-soft">{lead}</p>
      <div className="mt-8 space-y-4 text-base leading-relaxed text-ink-soft">
        {body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <Link href="/" className="mt-10 text-sm font-semibold text-brand-700 hover:text-brand-800">
        {t("back")}
      </Link>
    </main>
  );
}
