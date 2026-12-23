"use client";

import { useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Coins, Trophy, Users } from "lucide-react";
import { canPersistPreferences, COOKIE_CONSENT_EVENT } from "@/lib/cookie-consent";

const REVENUE_KEY = "ctrl-results-revenue-target";
const CUSTOMERS_KEY = "ctrl-results-customers-target";
const EVENT = "ctrl-results-targets-change";
const memoryTargets = new Map<string, number>();

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(EVENT, onStoreChange);
  window.addEventListener(COOKIE_CONSENT_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(EVENT, onStoreChange);
    window.removeEventListener(COOKIE_CONSENT_EVENT, onStoreChange);
  };
}

function readTarget(key: string, fallback: number) {
  if (!canPersistPreferences()) return memoryTargets.get(key) ?? fallback;
  try {
    const raw = window.localStorage.getItem(key);
    const value = Number(raw);
    return Number.isFinite(value) && value > 0 ? value : fallback;
  } catch {
    return memoryTargets.get(key) ?? fallback;
  }
}

function writeTarget(key: string, value: number) {
  memoryTargets.set(key, value);
  if (canPersistPreferences()) {
    try {
      window.localStorage.setItem(key, String(value));
    } catch {
      /* private mode / blocked storage */
    }
  }
  window.dispatchEvent(new Event(EVENT));
}

function progress(actual: number, target: number) {
  if (target <= 0) return 0;
  return Math.min(100, Math.round((actual / target) * 100));
}

export function MonthlyGoals({
  revenue,
  customers,
  locale,
}: {
  revenue: number;
  customers: number;
  locale: string;
}) {
  const t = useTranslations("results");
  const revenueTarget = useSyncExternalStore(
    subscribe,
    () => readTarget(REVENUE_KEY, 0),
    () => 0
  );
  const customersTarget = useSyncExternalStore(
    subscribe,
    () => readTarget(CUSTOMERS_KEY, 0),
    () => 0
  );
  const [editing, setEditing] = useState(false);
  const [revenueDraft, setRevenueDraft] = useState("");
  const [customersDraft, setCustomersDraft] = useState("");

  const euro = new Intl.NumberFormat(locale === "en" ? "en-IE" : "it-IT", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  });

  return (
    <section className="flex h-full min-w-0 flex-col rounded-[24px] bg-white p-4 elev-card sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="inline-flex items-center gap-2 text-base font-bold text-ink">
          <Trophy className="size-4 text-brand-600" />
          {t("goals")}
        </h2>
        <button
          type="button"
          onClick={() => {
            setRevenueDraft(revenueTarget ? String(revenueTarget) : "");
            setCustomersDraft(customersTarget ? String(customersTarget) : "");
            setEditing((value) => !value);
          }}
          className="text-xs font-semibold text-brand-700"
        >
          {editing ? t("cancel") : t("editGoals")}
        </button>
      </div>

      {editing ? (
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            writeTarget(REVENUE_KEY, Number(revenueDraft) || 0);
            writeTarget(CUSTOMERS_KEY, Number(customersDraft) || 0);
            setEditing(false);
          }}
        >
          <label className="block text-xs font-medium text-ink-soft">
            {t("revenueTarget")}
            <input
              type="number"
              min={0}
              value={revenueDraft}
              onChange={(event) => setRevenueDraft(event.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-brand-100 px-3 text-sm"
            />
          </label>
          <label className="block text-xs font-medium text-ink-soft">
            {t("customersTarget")}
            <input
              type="number"
              min={0}
              value={customersDraft}
              onChange={(event) => setCustomersDraft(event.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-brand-100 px-3 text-sm"
            />
          </label>
          <button
            type="submit"
            className="rounded-full bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white"
          >
            {t("saveGoals")}
          </button>
        </form>
      ) : (
        <div className="space-y-5">
          {[
            {
              key: "revenue",
              icon: Coins,
              label: t("kpi.revenue"),
              actual: euro.format(revenue),
              target: revenueTarget > 0 ? euro.format(revenueTarget) : t("noTarget"),
              pct: progress(revenue, revenueTarget),
            },
            {
              key: "customers",
              icon: Users,
              label: t("kpi.customers"),
              actual: String(customers),
              target: customersTarget > 0 ? String(customersTarget) : t("noTarget"),
              pct: progress(customers, customersTarget),
            },
          ].map((goal) => {
            const Icon = goal.icon;
            return (
              <div key={goal.key}>
                <div className="mb-2 flex items-center justify-between gap-2 text-sm">
                  <span className="inline-flex items-center gap-2 font-semibold text-ink">
                    <Icon className="size-4 text-brand-600" />
                    {goal.label}
                  </span>
                  <span className="text-xs font-semibold text-ink-soft">
                    {goal.actual} / {goal.target}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-brand-50">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#9333EA]"
                      style={{ width: `${goal.pct}%` }}
                    />
                  </div>
                  <span className="w-10 text-right text-xs font-bold text-ink">{goal.pct}%</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
