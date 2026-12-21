import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowLeft, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { TutorialAdminForm } from "@/components/support/tutorial-admin-form";
import {
  isPlatformAdmin,
  listAllTutorials,
  setTutorialPublished,
  deleteTutorial,
} from "@/server/support";
import { cn } from "@/lib/utils";

export default async function HelpAdminPage() {
  if (!(await isPlatformAdmin())) notFound();
  const t = await getTranslations("help.admin");
  const tutorials = await listAllTutorials();

  return (
    <div className="space-y-4">
      <Link
        href="/app/help"
        className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="size-4" />
        {t("back")}
      </Link>

      <Card className="p-8">
        <h1 className="text-2xl font-bold text-ink">{t("title")}</h1>
        <p className="mt-2 text-sm text-ink-soft">{t("subtitle")}</p>
      </Card>

      <div className="flex justify-end">
        <TutorialAdminForm />
      </div>

      <Card className="p-0">
        {tutorials.length === 0 ? (
          <p className="p-8 text-sm text-ink-faint">{t("empty")}</p>
        ) : (
          <ul className="divide-y divide-brand-100/40">
            {tutorials.map((tut) => (
              <li key={tut.id} className="flex flex-wrap items-center gap-3 px-6 py-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">{tut.title}</p>
                  <p className="text-xs text-ink-faint">
                    {tut.category} · {tut.locale.toUpperCase()}
                    {tut.videoUrl && " · 🎬"}
                  </p>
                </div>
                <form
                  action={async () => {
                    "use server";
                    await setTutorialPublished(tut.id, !tut.isPublished);
                  }}
                >
                  <button
                    type="submit"
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                      tut.isPublished
                        ? "bg-positive-soft text-positive"
                        : "bg-surface text-ink-faint hover:text-ink"
                    )}
                  >
                    {tut.isPublished ? t("published") : t("draft")}
                  </button>
                </form>
                <form
                  action={async () => {
                    "use server";
                    await deleteTutorial(tut.id);
                  }}
                >
                  <button
                    type="submit"
                    className="text-ink-faint transition-colors hover:text-red-500"
                    aria-label={t("delete")}
                    title={t("delete")}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
