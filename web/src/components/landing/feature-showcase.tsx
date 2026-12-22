"use client";

import { useState } from "react";

export type ShowcaseTab = {
  id: string;
  label: string;
  title: string;
  text: string;
  src: string;
};

export function FeatureShowcase({ tabs }: { tabs: ShowcaseTab[] }) {
  const [active, setActive] = useState(tabs[0]?.id ?? "");
  const current = tabs.find((tab) => tab.id === active) ?? tabs[0];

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
            onClick={() => setActive(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {current ? (
        <div className="lp-showcase-panel">
          <div className="lp-showcase-copy">
            <h3>{current.title}</h3>
            <p className="lp-lead">{current.text}</p>
          </div>
          <div className="lp-tilt lp-frame" data-reveal="">
            <div className="lp-frame-bar">
              <span />
              <span />
              <span />
              <p>business.ctrl / {current.label}</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current.src} alt={current.title} width={1440} height={900} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
