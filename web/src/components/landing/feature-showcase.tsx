"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { Tilt3D } from "./tilt-3d";

export type ShowcaseTab = {
  id: string;
  label: string;
  title: string;
  text: string;
  src: string;
};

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
            <h3>{current.title}</h3>
            <p className="lp-lead">{current.text}</p>
          </div>
          <Tilt3D className="lp-tilt lp-frame" max={12}>
            <div data-reveal="" data-speed="0.35">
              <div className="lp-frame-bar">
                <span />
                <span />
                <span />
                <p>business.ctrl / {current.label}</p>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={current.src} alt={current.title} width={1440} height={900} />
            </div>
          </Tilt3D>
        </div>
      ) : null}
    </div>
  );
}
