import Link from "next/link";
import { getTranslations, getLocale } from "next-intl/server";
import { Settings } from "lucide-react";
import { Card } from "@/components/ui/card";
import { FeaturedTutorialCard } from "@/components/support/featured-tutorial-card";
import { listPublishedTutorials, isPlatformAdmin } from "@/server/support";
import { toEmbedUrl } from "@/lib/video-embed";

export default async function HelpCenterPage() {
  const t = await getTranslations("help");
  const locale = await getLocale();
  const [tutorials, admin] = await Promise.all([
    listPublishedTutorials(locale),
    isPlatformAdmin(),
  ]);

  const byCategory = new Map<string, typeof tutorials>();
  for (const tut of tutorials) {
    const list = byCategory.get(tut.category) ?? [];
    list.push(tut);
    byCategory.set(tut.category, list);
  }

  return (
    <div className="space-y-4">
      <Card className="p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-ink">
              <span className="gradient-brand-text">{t("title")}</span>
            </h1>
            <p className="mt-2 text-sm text-ink-soft">{t("subtitle")}</p>
          </div>
          {admin && (
            <Link
              href="/app/help/admin"
              className="flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-card transition-colors hover:bg-ink/90"
            >
              <Settings className="size-3.5" />
              {t("manage")}
            </Link>
          )}
        </div>
      </Card>

      <FeaturedTutorialCard />

      {byCategory.size === 0 ? (
        <Card>
          <p className="text-sm text-ink-faint">{t("empty")}</p>
        </Card>
      ) : (
        [...byCategory.entries()].map(([category, items]) => (
          <section key={category} className="space-y-3">
            <h2 className="px-1 text-sm font-bold uppercase tracking-wide text-ink-soft">
              {category}
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {items.map((tut) => {
                const embed = tut.videoUrl ? toEmbedUrl(tut.videoUrl) : null;
                return (
                  <Card key={tut.id} className="overflow-hidden p-0">
                    {embed && (
                      <iframe
                        src={embed}
                        title={tut.title}
                        className="aspect-video w-full"
                        allow="accelerometer; encrypted-media; picture-in-picture"
                        allowFullScreen
                        loading="lazy"
                      />
                    )}
                    <div className="p-5">
                      <h3 className="font-bold text-ink">{tut.title}</h3>
                      {tut.description && (
                        <p className="mt-1 text-sm text-ink-soft">{tut.description}</p>
                      )}
                      {tut.content && (
                        <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink-soft">
                          {tut.content}
                        </p>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
