"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTranslations, useFormatter } from "next-intl";
import { CheckCircle2, Loader2, XCircle, Clock } from "lucide-react";
import { syncScrapingJob } from "@/server/scraper/jobs";
import { cn } from "@/lib/utils";

export interface JobView {
  id: string;
  query: string;
  status: "pending" | "running" | "paused" | "completed" | "failed" | "canceled";
  resultCount: number;
  createdAt: string;
}

const STATUS_STYLE: Record<JobView["status"], string> = {
  pending: "bg-surface text-ink-soft",
  running: "bg-brand-50 text-brand-700",
  paused: "bg-surface text-ink-soft",
  completed: "bg-positive-soft text-positive",
  failed: "bg-red-50 text-red-600",
  canceled: "bg-surface text-ink-faint",
};

export function JobList({ jobs }: { jobs: JobView[] }) {
  const t = useTranslations("prospecting");
  const format = useFormatter();
  const router = useRouter();
  const hasActive = jobs.some((j) => j.status === "running" || j.status === "pending");

  // Poll the worker for active jobs; refresh the page data on changes.
  useEffect(() => {
    if (!hasActive) return;
    const interval = setInterval(async () => {
      const active = jobs.filter((j) => j.status === "running" || j.status === "pending");
      const results = await Promise.all(active.map((j) => syncScrapingJob(j.id)));
      if (results.some((r) => r.status === "completed" || r.status === "failed")) {
        router.refresh();
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [hasActive, jobs, router]);

  if (jobs.length === 0) {
    return (
      <div className="rounded-2xl bg-[#f8f6fd] px-4 py-6 text-center">
        <p className="text-sm text-ink-soft">{t("noJobs")}</p>
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      {jobs.map((job) => (
        <li
          key={job.id}
          className="flex items-center gap-3 rounded-2xl bg-[#f8f6fd] px-4 py-3"
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-ink">
              {job.query}
            </span>
            <span className="text-xs text-ink-faint">
              {format.dateTime(new Date(job.createdAt), {
                day: "2-digit",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              })}
              {job.status === "completed" && (
                <> · {t("results", { count: job.resultCount })}</>
              )}
            </span>
          </span>
          <span
            className={cn(
              "flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
              STATUS_STYLE[job.status]
            )}
          >
            {job.status === "running" && <Loader2 className="size-3 animate-spin" />}
            {job.status === "pending" && <Clock className="size-3" />}
            {job.status === "completed" && <CheckCircle2 className="size-3" />}
            {job.status === "failed" && <XCircle className="size-3" />}
            {t(`status.${job.status}`)}
          </span>
        </li>
      ))}
    </ul>
  );
}
