import { getTranslations } from "next-intl/server";
import { Filter, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { NewSegmentForm } from "@/components/segments/new-segment-form";
import { listSegmentsWithCounts, deleteSegment } from "@/server/segments";

export default async function SegmentsPage() {
  const t = await getTranslations("segments");
  const segments = await listSegmentsWithCounts();

  return (
    <div className="space-y-4">
      <Card className="p-8">
        <h1 className="text-2xl font-bold text-ink">
          {t("title").split(" ")[0]}{" "}
          <span className="gradient-brand-text">
            {t("title").split(" ").slice(1).join(" ")}
          </span>
        </h1>
        <p className="mt-2 text-sm text-ink-soft">{t("subtitle")}</p>
      </Card>

      <div className="flex justify-end">
        <NewSegmentForm />
      </div>

      {segments.length === 0 ? (
        <Card>
          <p className="text-sm text-ink-faint">{t("empty")}</p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {segments.map((s) => (
            <Card key={s.id} className="flex h-full flex-col">
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Filter className="size-5" strokeWidth={1.9} />
                </span>
                <form
                  action={async () => {
                    "use server";
                    await deleteSegment(s.id);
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
              </div>
              <h3 className="mt-3 font-bold text-ink">{s.name}</h3>
              {s.description && (
                <p className="mt-1 text-sm text-ink-soft">{s.description}</p>
              )}
              <p className="mt-auto pt-4 text-sm font-semibold text-brand-700">
                {t("leadsInSegment", { count: s.leadCount })}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
