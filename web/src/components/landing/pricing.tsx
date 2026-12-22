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
  features: string[];
  cta: string;
};

const PLAN_ICONS: Record<LandingPlan["id"], LucideIcon[]> = {
  free: [LayoutDashboard, MapPin, Sparkles, Target, Bot],
  pro: [Radar, MapPinned, BrainCircuit, MessageSquare, Workflow, Calendar, BarChart3],
  premium: [Layers, Zap, SearchCheck, GitBranch, Cpu, LineChart, Headphones],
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
        <Tilt3D key={plan.id} className={`lp-plan${plan.id === "pro" ? " is-pro" : ""}`}>
          <article data-reveal="">
            <p className="lp-plan-name">
              {plan.name}
              {plan.id === "pro" ? <span className="lp-plan-tag">{popular}</span> : null}
            </p>
            <div className="lp-plan-price">
              <strong>{plan.price}</strong>
              <span>{plan.id === "free" ? plan.duration : perMonth}</span>
            </div>
            <ul className="lp-plan-list">
              {plan.features.map((feature, index) => {
                const Icon = PLAN_ICONS[plan.id][index] ?? LayoutDashboard;
                return (
                  <li key={feature}>
                    <span className="lp-plan-ico" aria-hidden="true">
                      <Icon size={15} strokeWidth={2.4} />
                    </span>
                    <span>{feature}</span>
                  </li>
                );
              })}
            </ul>
            <Link href="/register" className={`lp-btn ${plan.id === "pro" ? "lp-btn-violet" : "lp-btn-dark"} lp-btn-block`} data-lp-leave="">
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
