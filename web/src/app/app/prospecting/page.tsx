import { getTranslations } from "next-intl/server";
import { Card } from "@/components/ui/card";
import { ProspectingSearchForm } from "@/components/prospecting/search-form";
import { JobList, type JobView } from "@/components/prospecting/job-list";
import { LeadsMapLazy } from "@/components/prospecting/leads-map-lazy";
import { listScrapingJobs } from "@/server/scraper/jobs";
import { leadsGeoJson } from "@/server/leads";

export default async function ProspectingPage() {
  const t = await getTranslations("prospecting");
  const [jobs, geo] = await Promise.all([listScrapingJobs(), leadsGeoJson()]);

  const jobViews: JobView[] = jobs.map((j) => ({
    id: j.id,
    query: j.query,
    status: j.status,
    resultCount: j.resultCount,
    createdAt: j.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-4">
      <Card className="p-8">
        <h1 className="max-w-2xl text-2xl font-bold leading-tight text-ink">
          {t("title").split(" ").slice(0, 3).join(" ")}{" "}
          <span className="gradient-brand-text">
            {t("title").split(" ").slice(3).join(" ")}
          </span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
          {t("subtitle")}
        </p>
        <div className="mt-6">
          <ProspectingSearchForm />
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-ink-soft">
            {t("jobs")}
          </h2>
          <JobList jobs={jobViews} />
        </Card>

        <Card>
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-ink-soft">
            {t("map")}
          </h2>
          {geo.features.length > 0 ? (
            <LeadsMapLazy data={geo} />
          ) : (
            <p className="text-sm text-ink-faint">{t("noMapData")}</p>
          )}
        </Card>
      </div>
    </div>
  );
}
