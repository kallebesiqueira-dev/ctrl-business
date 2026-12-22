"use client";

import { useMemo, useState } from "react";

export type EngineeringNode = {
  id: string;
  tag: string;
  title: string;
  summary: string;
  detail: string;
};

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
  const current = useMemo(() => nodes.find((node) => node.id === active) ?? nodes[0], [active, nodes]);
  const activeIndex = Math.max(
    0,
    nodes.findIndex((node) => node.id === active),
  );

  return (
    <div className="lp-uml">
      <div className="lp-uml-board">
        <div className="lp-uml-nodes">
          {nodes.map((node, index) => (
            <div key={node.id} className="lp-uml-slot">
              <button
                type="button"
                className={`lp-uml-node${node.id === active ? " is-on" : ""}`}
                onMouseEnter={() => setActive(node.id)}
                onFocus={() => setActive(node.id)}
                onClick={() => setActive(node.id)}
              >
                <header>
                  <span className="lp-uml-tag">{node.tag}</span>
                  <span className="lp-uml-live">
                    <i />
                    {live}
                  </span>
                </header>
                <h3>{node.title}</h3>
                <p>{node.summary}</p>
                <div className="lp-uml-ports">
                  <span>{input}</span>
                  <span>{output}</span>
                </div>
              </button>
              {index < nodes.length - 1 ? (
                <svg className="lp-uml-wire" viewBox="0 0 72 28" aria-hidden="true">
                  <circle cx="6" cy="14" r="3.2" fill="#fff" stroke={index === activeIndex || index === activeIndex - 1 ? "#7c3aed" : "#c4b5fd"} strokeWidth="1.6" />
                  <path
                    className={`lp-uml-flow${index === activeIndex || index === activeIndex - 1 ? " is-on" : ""}`}
                    d="M 12 14 H 60"
                  />
                  <circle className="lp-uml-pulse" cx="12" cy="14" r="3.2" />
                  <circle cx="66" cy="14" r="3.2" fill="#fff" stroke={index === activeIndex || index === activeIndex - 1 ? "#7c3aed" : "#c4b5fd"} strokeWidth="1.6" />
                </svg>
              ) : null}
            </div>
          ))}
        </div>
      </div>
      {current ? (
        <div className="lp-uml-detail" data-reveal="">
          <p className="lp-uml-tag">{current.tag}</p>
          <h3>{current.title}</h3>
          <p>{current.detail}</p>
        </div>
      ) : null}
    </div>
  );
}
