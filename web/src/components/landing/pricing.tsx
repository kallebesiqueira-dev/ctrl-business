import Link from "next/link";
import { Check } from "lucide-react";
import { Tilt3D } from "./tilt-3d";

export type LandingPlan = {
  id: "free" | "pro" | "premium";
  name: string;
  price: string;
  duration?: string;
  features: string[];
  cta: string;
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
            {plan.features.map((feature) => (
              <li key={feature}>
                <Check size={16} strokeWidth={3} aria-hidden="true" />
                <span>{feature}</span>
              </li>
            ))}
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
