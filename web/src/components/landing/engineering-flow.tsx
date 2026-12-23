"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { Layers, MessageSquare, Radar, TrendingUp, Workflow, type LucideIcon } from "lucide-react";
import { Tilt3D } from "./tilt-3d";

const NODE_ICONS: Record<string, LucideIcon> = {
  prospect: Radar,
  crm: Layers,
  auto: Workflow,
  omni: MessageSquare,
  roi: TrendingUp,
};

export type EngineeringNode = {
  id: string;
  tag: string;
  title: string;
  summary: string;
  detail: string;
};

const CYCLE_MS = 3500;

export function EngineeringFlow({
  nodes,
  live,
  input,
  output,
}: {
  nodes: EngineeringNode[];
  live: string;
  input: string;
  output: string;
}) {
  const [active, setActive] = useState(nodes[0]?.id ?? "");
  const [paused, setPaused] = useState(false);
  const current = useMemo(() => nodes.find((node) => node.id === active) ?? nodes[0], [active, nodes]);
  const activeIndex = Math.max(
    0,
    nodes.findIndex((node) => node.id === active),
  );

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || paused || nodes.length < 2) return;
    const timer = window.setTimeout(() => {
      setActive((id) => {
        const index = nodes.findIndex((node) => node.id === id);
        return nodes[(index + 1) % nodes.length]?.id ?? id;
      });
    }, CYCLE_MS);
    return () => window.clearTimeout(timer);
  }, [active, nodes, paused]);

  const focus = (id: string) => {
    setPaused(true);
    setActive(id);
  };

  return (
    <div className="lp-uml" onMouseLeave={() => setPaused(false)}>
      <div className="lp-uml-board">
        <div className="lp-uml-nodes">
          {nodes.map((node, index) => {
            const Icon = NODE_ICONS[node.id] ?? Radar;
            return (
            <Fragment key={node.id}>
              <Tilt3D className="lp-uml-tilt" max={10}>
              <button
                type="button"
                className={`lp-uml-node${node.id === active ? " is-on" : ""}`}
                onMouseEnter={() => focus(node.id)}
                onFocus={() => focus(node.id)}
                onClick={() => focus(node.id)}
              >
                <header>
                  <span className="lp-uml-tag">{node.tag}</span>
                  <span className="lp-uml-live">
                    <i />
                    {live}
                  </span>
                </header>
                <span className="lp-uml-icon" aria-hidden="true">
                  <Icon size={18} strokeWidth={2.2} />
                </span>
                <div className="lp-uml-copy">
                  <h3>{node.title}</h3>
                  <p>{node.summary}</p>
                </div>
                <div className="lp-uml-ports">
                  <span>{input}</span>
                  <span>{output}</span>
                </div>
              </button>
              </Tilt3D>
              {index < nodes.length - 1 ? (
                <>
                <svg className="lp-uml-wire is-across" viewBox="0 0 72 28" aria-hidden="true">
                  <circle cx="6" cy="14" r="3.2" fill="#fff" stroke={index === activeIndex || index === activeIndex - 1 ? "#7c3aed" : "#c4b5fd"} strokeWidth="1.6" />
                  <path
                    className={`lp-uml-flow${index === activeIndex || index === activeIndex - 1 ? " is-on" : ""}`}
                    d="M 12 14 H 60"
                  />
                  <circle className="lp-uml-pulse" cx="12" cy="14" r="3.4" />
                  <circle cx="66" cy="14" r="3.2" fill="#fff" stroke={index === activeIndex || index === activeIndex - 1 ? "#7c3aed" : "#c4b5fd"} strokeWidth="1.6" />
                </svg>
                <svg className="lp-uml-wire is-down" viewBox="0 0 28 56" aria-hidden="true">
                  <circle cx="14" cy="6" r="3.2" fill="#fff" stroke={index === activeIndex || index === activeIndex - 1 ? "#7c3aed" : "#c4b5fd"} strokeWidth="1.6" />
                  <path
                    className={`lp-uml-flow${index === activeIndex || index === activeIndex - 1 ? " is-on" : ""}`}
                    d="M 14 12 V 44"
                  />
                  <circle className="lp-uml-pulse is-down" cx="14" cy="12" r="3.4" />
                  <circle cx="14" cy="50" r="3.2" fill="#fff" stroke={index === activeIndex || index === activeIndex - 1 ? "#7c3aed" : "#c4b5fd"} strokeWidth="1.6" />
                </svg>
                </>
              ) : null}
            </Fragment>
            );
          })}
        </div>
      </div>
      {current ? (
        <div className="lp-uml-detail" data-reveal="" data-node={current.id}>
          <div className="lp-uml-progress" aria-hidden="true">
            <span key={`${active}-${paused ? "pause" : "run"}`} className={paused ? "is-paused" : undefined} />
          </div>
          <p className="lp-uml-tag">{current.tag}</p>
          <h3>{current.title}</h3>
          <p>{current.detail}</p>
        </div>
      ) : null}
    </div>
  );
}
