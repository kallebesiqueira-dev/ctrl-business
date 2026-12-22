"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Building2,
  ChevronDown,
  MapPin,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import { startProspectingSearch } from "@/server/scraper/jobs";

const SECTORS = [
  "restaurants",
  "construction",
  "health",
  "accounting",
  "legal",
  "retail",
  "hospitality",
  "services",
] as const;

const AREAS = [
  "chItLombardy",
  "lugano",
  "zurich",
  "milan",
  "como",
  "ticino",
  "lombardy",
] as const;

const SIZES = ["under50", "from50to200", "over200"] as const;

type SectorKey = (typeof SECTORS)[number];
type AreaKey = (typeof AREAS)[number];
type SizeKey = (typeof SIZES)[number];

function composeQuery({
  query,
  sector,
  area,
  size,
}: {
  query: string;
  sector: string;
  area: string;
  size: string;
}) {
  const freeText = query.trim();
  if (freeText.length >= 3) {
    return [freeText, area, size].filter(Boolean).join(" ");
  }
  return [sector, size, area ? `a ${area}` : ""].filter(Boolean).join(" ").trim();
}

export function ProspectingSearchForm() {
  const t = useTranslations("prospecting");
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState<SectorKey | "">("");
  const [area, setArea] = useState<AreaKey | "">("");
  const [size, setSize] = useState<SizeKey | "">("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const composed = composeQuery({
      query,
      sector: sector ? t(`sectors.${sector}`) : "",
      area: area ? t(`areas.${area}`) : "",
      size: size ? t(`sizes.${size}`) : "",
    });
    setLoading(true);
    setNotice(null);
    const res = await startProspectingSearch(composed);
    setLoading(false);
    if (res.ok) {
      setNotice({
        kind: "ok",
        text: res.interpretedBy === "ai" ? t("interpretedByAi") : t("interpretedByRules"),
      });
      setQuery("");
      router.refresh();
    } else {
      setNotice({ kind: "error", text: t(`errors.${res.error}`) });
      if (res.error !== "INVALID_QUERY") router.refresh();
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex h-full flex-1 flex-col gap-3">
      <label className="block">
        <span className="mb-1 block text-[12px] font-semibold text-ink-soft">
          {t("queryLabel")}
        </span>
        <span className="relative block">
          <Sparkles className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-brand-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("placeholder")}
            className="h-11 w-full rounded-2xl border border-brand-100 bg-[#fbfaff] px-3 pl-10 text-sm text-ink placeholder:text-ink-faint focus:border-brand-400 focus:outline-2 focus:outline-brand-200"
          />
        </span>
      </label>

      <FilterSelect
        label={t("sector")}
        icon={Building2}
        value={sector}
        placeholder={t("sectorPlaceholder")}
        onChange={(value) => setSector(value as SectorKey | "")}
        options={SECTORS.map((key) => ({ value: key, label: t(`sectors.${key}`) }))}
      />
      <FilterSelect
        label={t("area")}
        icon={MapPin}
        value={area}
        placeholder={t("areaPlaceholder")}
        onChange={(value) => setArea(value as AreaKey | "")}
        options={AREAS.map((key) => ({ value: key, label: t(`areas.${key}`) }))}
      />
      <FilterSelect
        label={t("size")}
        icon={Users}
        value={size}
        placeholder={t("sizePlaceholder")}
        onChange={(value) => setSize(value as SizeKey | "")}
        options={SIZES.map((key) => ({ value: key, label: t(`sizes.${key}`) }))}
      />

      <button
        type="submit"
        disabled={loading}
        className="mt-auto inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#9333EA] px-3 text-[13px] font-semibold text-white shadow-[0_12px_24px_-12px_rgb(124_58_237_/_0.85)] transition hover:brightness-110 disabled:opacity-60 sm:text-sm"
      >
        <Search className="size-4" />
        {loading ? t("starting") : t("start")}
      </button>

      {notice && (
        <p
          role={notice.kind === "error" ? "alert" : "status"}
          className={
            notice.kind === "error"
              ? "rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600"
              : "rounded-xl bg-positive-soft px-3 py-2 text-sm text-positive"
          }
        >
          {notice.text}
        </p>
      )}
    </form>
  );
}

function FilterSelect({
  label,
  icon: Icon,
  value,
  placeholder,
  onChange,
  options,
}: {
  label: string;
  icon: typeof Building2;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[12px] font-semibold text-ink-soft">{label}</span>
      <span className="relative block">
        <Icon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-full appearance-none rounded-2xl border border-brand-100 bg-[#fbfaff] px-3 pl-10 pr-10 text-sm text-ink focus:border-brand-400 focus:outline-2 focus:outline-brand-200"
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
      </span>
    </label>
  );
}
