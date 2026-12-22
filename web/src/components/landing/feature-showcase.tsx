"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import {
  BarChart3,
  Bot,
  Check,
  Copy,
  Filter,
  Flag,
  Inbox,
  Kanban,
  Layers,
  LayoutDashboard,
  MapPinned,
  MessageSquare,
  PieChart,
  Radar,
  Route,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react";
import { Tilt3D } from "./tilt-3d";

export type ShowcaseHighlight = {
  icon: string;
  label: string;
};

export type ShowcaseTab = {
  id: string;
  label: string;
  eyebrow: string;
  icon: string;
  titleLead: string;
  titleAccent: string;
  text: string;
  highlights: ShowcaseHighlight[];
  src: string;
};

const SHOWCASE_ICONS: Record<string, LucideIcon> = {
  home: LayoutDashboard,
  radar: Radar,
  layers: Layers,
  message: MessageSquare,
  chart: BarChart3,
  route: Route,
  bot: Bot,
  map: MapPinned,
  spark: Sparkles,
  target: Target,
  copy: Copy,
  kanban: Kanban,
  filter: Filter,
  inbox: Inbox,
  check: Check,
  pie: PieChart,
  flag: Flag,
};

function ShowcaseIcon({ name }: { name: string }) {
  const Icon = SHOWCASE_ICONS[name] ?? LayoutDashboard;
  return <Icon size={14} strokeWidth={2.4} />;
}

export function FeatureShowcase({ tabs }: { tabs: ShowcaseTab[] }) {
  const [active, setActive] = useState(tabs[0]?.id ?? "");
  const panel = useRef<HTMLDivElement>(null);
  const current = tabs.find((tab) => tab.id === active) ?? tabs[0];

  const choose = (id: string) => {
    if (id === active) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const node = panel.current;
    if (!node || reduce) {
      setActive(id);
      return;
    }
    gsap.to(node, {
      opacity: 0,
      y: 12,
      duration: 0.22,
      ease: "power2.in",
      onComplete: () => {
        setActive(id);
        requestAnimationFrame(() => {
          gsap.fromTo(node, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, ease: "expo.out" });
        });
      },
    });
  };

  return (
    <div>
      <div className="lp-showcase-tabs" role="tablist" aria-label="Dashboard">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.id === active}
            className={tab.id === active ? "is-on" : undefined}
            onClick={() => choose(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {current ? (
        <div className="lp-showcase-panel" ref={panel}>
          <div className="lp-showcase-copy">
            <p className="lp-live-pill">
              <span className="lp-showcase-ico" aria-hidden="true">
                <ShowcaseIcon name={current.icon} />
              </span>
              {current.eyebrow}
            </p>
            <h3>
              {current.titleLead} <em>{current.titleAccent}</em>
            </h3>
            <p className="lp-lead">{current.text}</p>
            <ul className="lp-showcase-highlights">
              {current.highlights.map((item) => (
                <li key={item.label}>
                  <span aria-hidden="true">
                    <ShowcaseIcon name={item.icon} />
                  </span>
                  {item.label}
                </li>
              ))}
            </ul>
          </div>
          <Tilt3D className="lp-tilt lp-frame" max={7}>
            <div className="lp-frame-bar">
              <span />
              <span />
              <span />
              <p>business.ctrl / {current.label}</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current.src} alt={`${current.titleLead} ${current.titleAccent}`} width={1440} height={900} />
          </Tilt3D>
        </div>
      ) : null}
    </div>
  );
}
