"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  BarChart3,
  Building2,
  Filter,
  Mail,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Plus,
  Users,
  Zap,
} from "lucide-react";
import { SegmentForm, type SegmentDraft } from "@/components/segments/segment-form";
import {
  criteriaEntries,
  removeCriterion,
  type SegmentCriterionKey,
} from "@/lib/segment-criteria";
import { deleteSegment, duplicateSegment, updateSegment } from "@/server/segments";
import type { SegmentFilter } from "@/server/segment-filter";
import { cn } from "@/lib/utils";

export type SegmentRow = {
  id: string;
  name: string;
  description: string | null;
  filter: SegmentFilter;
  leadCount: number;
  audienceShare: number;
};

function Donut({ value }: { value: number }) {
  const radius = 28;
  const circ = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <svg viewBox="0 0 72 72" className="size-[72px]" aria-hidden="true">
      <circle cx="36" cy="36" r={radius} fill="none" stroke="#ece6ff" strokeWidth="8" />
      <circle
        cx="36"
        cy="36"
        r={radius}
        fill="none"
        stroke="#7C3AED"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={`${(clamped / 100) * circ} ${circ}`}
        transform="rotate(-90 36 36)"
      />
      <text
        x="36"
        y="40"
        textAnchor="middle"
        className="fill-ink text-[13px] font-extrabold"
      >
        {clamped}%
      </text>
    </svg>
  );
}

export function SegmentsBoard({
  segments,
  locale,
}: {
  segments: SegmentRow[];
  locale: string;
}) {
  const t = useTranslations("segments");
  const tl = useTranslations("leads.status");
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string | null>(segments[0]?.id ?? null);
  const [draft, setDraft] = useState<SegmentDraft | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const selected = segments.find((segment) => segment.id === selectedId) ?? segments[0] ?? null;
  const chips = selected ? criteriaEntries(selected.filter) : [];

  function formatCount(value: number) {
    return new Intl.NumberFormat(locale === "en" ? "en-US" : "it-IT").format(value);
  }

  function chipLabel(key: SegmentCriterionKey, value: string) {
    switch (key) {
      case "city":
        return `${t("filterCity")}: ${value}`;
      case "industry":
        return `${t("filterIndustry")}: ${value}`;
      case "status":
        return `${t("filterStatus")}: ${tl(value as SegmentFilter["status"] & string)}`;
      case "hasWebsite":
        return value === "yes" ? t("filterHasWebsite") : t("filterNoWebsite");
      case "hasEmail":
        return t("filterHasEmail");
      case "minScore":
        return `${t("filterMinScore")}: ${value}`;
      default: {
        const exhaustive: never = key;
        return exhaustive;
      }
    }
  }

  async function run(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
      setMenuId(null);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function removeChip(key: SegmentCriterionKey) {
    if (!selected) return;
    await run(() =>
      updateSegment(selected.id, {
        name: selected.name,
        description: selected.description ?? undefined,
        filter: removeCriterion(selected.filter, key),
      })
    );
  }

  return (
    <>
      <div className="grid items-stretch gap-3 xl:grid-cols-[minmax(240px,0.9fr)_minmax(280px,1.15fr)_minmax(200px,0.7fr)]">
        <section className="flex h-full min-w-0 flex-col rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-2 text-base font-bold text-ink">
              <Users className="size-4 text-brand-600" />
              {t("mySegments")}
            </h2>
            <button
              type="button"
              onClick={() => setDraft({ name: "", description: "", filter: {} })}
              className="inline-flex h-8 items-center gap-1 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#9333EA] px-3 text-xs font-semibold text-white"
            >
              <Plus className="size-3.5" />
              {t("newSegment")}
            </button>
          </div>
          {segments.length === 0 ? (
            <p className="text-sm text-ink-faint">{t("empty")}</p>
          ) : (
            <ul className="space-y-2">
              {segments.map((segment) => {
                const selectedRow = selected?.id === segment.id;
                return (
                  <li key={segment.id} className="relative">
                    <div
                      className={cn(
                        "flex items-center gap-2 rounded-2xl border px-3 py-2.5",
                        selectedRow
                          ? "border-brand-300 bg-[#faf8ff]"
                          : "border-transparent bg-surface"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedId(segment.id)}
                        className="flex min-w-0 flex-1 items-center gap-2 text-left"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600">
                          <Building2 className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">
                          {segment.name}
                        </span>
                        <span className="shrink-0 text-xs font-semibold text-brand-700">
                          {t("contactsCount", { count: formatCount(segment.leadCount) })}
                        </span>
                      </button>
                      <button
                        type="button"
                        className="text-ink-faint hover:text-ink"
                        aria-label={t("actions")}
                        onClick={() => setMenuId((current) => (current === segment.id ? null : segment.id))}
                      >
                        <MoreHorizontal className="size-4" />
                      </button>
                    </div>
                    {menuId === segment.id && (
                      <div className="absolute right-2 top-11 z-20 w-36 rounded-xl border border-brand-100 bg-white py-1 shadow-lg">
                        <button
                          type="button"
                          className="block w-full px-3 py-1.5 text-left text-xs font-medium text-ink hover:bg-brand-50"
                          onClick={() => {
                            setMenuId(null);
                            setDraft({
                              id: segment.id,
                              name: segment.name,
                              description: segment.description ?? "",
                              filter: segment.filter,
                            });
                          }}
                        >
                          {t("edit")}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          className="block w-full px-3 py-1.5 text-left text-xs font-medium text-ink hover:bg-brand-50"
                          onClick={() => run(() => duplicateSegment(segment.id))}
                        >
                          {t("duplicate")}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          className="block w-full px-3 py-1.5 text-left text-xs font-medium text-red-600 hover:bg-red-50"
                          onClick={() => {
                            if (!window.confirm(t("confirmDelete"))) return;
                            run(() => deleteSegment(segment.id));
                          }}
                        >
                          {t("delete")}
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="flex min-w-0 flex-col gap-3">
          <section className="rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] sm:p-5">
            {selected ? (
              <>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <h2 className="inline-flex min-w-0 items-center gap-2 text-base font-bold text-ink">
                    <Building2 className="size-4 shrink-0 text-brand-600" />
                    <span className="truncate">{selected.name}</span>
                  </h2>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-positive-soft px-2.5 py-1 text-[11px] font-semibold text-positive">
                      {t("active")}
                    </span>
                    <button
                      type="button"
                      className="text-ink-faint hover:text-ink"
                      aria-label={t("actions")}
                      onClick={() =>
                        setDraft({
                          id: selected.id,
                          name: selected.name,
                          description: selected.description ?? "",
                          filter: selected.filter,
                        })
                      }
                    >
                      <MoreHorizontal className="size-4" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-4 rounded-[20px] bg-[#faf8ff] px-4 py-4">
                  <div>
                    <p className="inline-flex items-center gap-2 text-brand-600">
                      <Users className="size-4" />
                    </p>
                    <p className="mt-1 text-[1.7rem] font-extrabold leading-none text-ink">
                      {formatCount(selected.leadCount)}
                    </p>
                    <p className="mt-1 text-xs text-ink-soft">{t("contactsInSegment")}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Donut value={selected.audienceShare} />
                    <p className="max-w-[5.5rem] text-xs leading-tight text-ink-soft">
                      {t("ofTotalAudience")}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-sm text-ink-faint">{t("empty")}</p>
            )}
          </section>

          <section className="flex-1 rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] sm:p-5">
            <h2 className="mb-3 inline-flex items-center gap-2 text-base font-bold text-ink">
              <Filter className="size-4 text-brand-600" />
              {t("criteria")}
            </h2>
            {!selected || chips.length === 0 ? (
              <p className="text-sm text-ink-faint">{t("noCriteria")}</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {chips.map((chip) => (
                  <span
                    key={chip.key}
                    className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700"
                  >
                    {chipLabel(chip.key, chip.value)}
                    <button
                      type="button"
                      disabled={busy}
                      aria-label={t("removeCriterion")}
                      onClick={() => removeChip(chip.key)}
                      className="text-brand-500 hover:text-brand-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </section>
        </div>

        <section className="flex h-full min-w-0 flex-col rounded-[24px] bg-white p-4 shadow-[0_10px_28px_-22px_rgb(76_29_149_/_0.3)] sm:p-5">
          <h2 className="mb-3 inline-flex items-center gap-2 text-base font-bold text-ink">
            <Zap className="size-4 text-brand-600" />
            {t("segmentActions")}
          </h2>
          <div className="flex flex-1 flex-col gap-2">
            {[
              {
                href: selected ? `/app/email-marketing?segment=${selected.id}` : "/app/email-marketing",
                icon: Mail,
                label: t("sendEmail"),
              },
              {
                href: selected ? `/app/messages?segment=${selected.id}` : "/app/messages",
                icon: MessageCircle,
                label: t("sendWhatsapp"),
              },
              {
                href: selected ? `/app/automations?segment=${selected.id}` : "/app/automations",
                icon: Zap,
                label: t("createAutomation"),
              },
              {
                href: selected ? `/app/results?segment=${selected.id}` : "/app/results",
                icon: BarChart3,
                label: t("viewResults"),
              },
            ].map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.label}
                  href={action.href}
                  className="inline-flex h-11 items-center gap-2 rounded-2xl border border-brand-100 bg-[#faf8ff] px-3 text-sm font-semibold text-ink hover:border-brand-300"
                >
                  <Icon className="size-4 text-brand-600" />
                  {action.label}
                </Link>
              );
            })}
            <button
              type="button"
              disabled={!selected}
              onClick={() =>
                selected &&
                setDraft({
                  id: selected.id,
                  name: selected.name,
                  description: selected.description ?? "",
                  filter: selected.filter,
                })
              }
              className="inline-flex h-11 items-center gap-2 rounded-2xl border border-brand-100 bg-[#faf8ff] px-3 text-left text-sm font-semibold text-ink hover:border-brand-300 disabled:opacity-50"
            >
              <Pencil className="size-4 text-brand-600" />
              {t("editCriteria")}
            </button>
          </div>
        </section>
      </div>

      {draft && <SegmentForm draft={draft} onClose={() => setDraft(null)} />}
    </>
  );
}
