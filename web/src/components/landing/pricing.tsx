import Link from "next/link";
import {
  BarChart3,
  Bot,
  BrainCircuit,
  Calendar,
  Cpu,
  GitBranch,
  Headphones,
  Layers,
  LayoutDashboard,
  LineChart,
  MapPin,
  MapPinned,
  MessageSquare,
  Radar,
  SearchCheck,
  Sparkles,
  Target,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Tilt3D } from "./tilt-3d";

export type LandingPlan = {
  id: "free" | "pro" | "premium";
  name: string;
  price: string;
  duration?: string;
  line: string;
  billing: string;
  limits: string[];
  features: string[];
  cta: string;
};

const PLAN_ICONS: Record<LandingPlan["id"], LucideIcon[]> = {
  free: [LayoutDashboard, MapPin, Sparkles, Target, Bot],
  pro: [Radar, MapPinned, BrainCircuit, MessageSquare, Workflow, Calendar, BarChart3],
  premium: [Layers, Zap, SearchCheck, GitBranch, Cpu, LineChart, Headphones],
};

function formatPeriod(perMonth: string) {
  return perMonth.startsWith("/") && !perMonth.startsWith("/ ") ? `/ ${perMonth.slice(1)}` : perMonth;
}

const PLAN_CTA: Record<LandingPlan["id"], string> = {
  free: "lp-btn-dark",
  pro: "lp-btn-ink",
  premium: "lp-btn-violet",
};

export function PricingPlans({
  plans,
  perMonth,
  popular,
}: {
  plans: LandingPlan[];
  perMonth: string;
  popular: string;
}) {
  return (
    <div className="lp-plans">
      {plans.map((plan) => (
        <Tilt3D key={plan.id} className={`lp-plan is-${plan.id}`} max={6}>
          <article>
            <div className="lp-plan-art" aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
            <header className="lp-plan-head">
              <p className="lp-plan-name">
                {plan.name}
                {plan.id === "pro" ? <span className="lp-plan-tag">{popular}</span> : null}
              </p>
              <p className="lp-plan-line">{plan.line}</p>
            </header>
            <div className="lp-plan-price">
              <span className="lp-plan-currency">€</span>
              <strong>{plan.price.replace(/[^\d]/g, "")}</strong>
              <span className="lp-plan-per">{plan.id === "free" ? plan.duration : formatPeriod(perMonth)}</span>
            </div>
            <p className="lp-plan-billing">{plan.billing}</p>
            <ul className="lp-plan-limits">
              {plan.limits.map((limit) => (
                <li key={limit}>{limit}</li>
              ))}
            </ul>
            <ul className="lp-plan-list">
              {plan.features.map((feature, index) => {
                const Icon = PLAN_ICONS[plan.id][index] ?? LayoutDashboard;
                return (
                  <li key={feature}>
                    <span className="lp-plan-ico" aria-hidden="true">
                      <Icon size={14} strokeWidth={2.4} />
                    </span>
                    <span>{feature}</span>
                  </li>
                );
              })}
            </ul>
            <Link href="/register" className={`lp-btn ${PLAN_CTA[plan.id]} lp-btn-block`} data-lp-leave="">
              <span>{plan.cta}</span>
              <span className="lp-btn-icon" aria-hidden="true">
                ↗
              </span>
            </Link>
          </article>
        </Tilt3D>
      ))}
    </div>
  );
}
