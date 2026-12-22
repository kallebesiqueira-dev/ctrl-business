"use client";

import { useEffect, useRef } from "react";

const WAVE_RISE =
  "M-80 100 C 80 42, 200 158, 360 100 S 640 42, 800 100 S 1080 158, 1240 100 S 1520 42, 1680 100";
const WAVE_FALL =
  "M-80 100 C 80 158, 200 42, 360 100 S 640 158, 800 100 S 1080 42, 1240 100 S 1520 158, 1680 100";

export function WaveMarquee({
  items,
  tone,
  reverse = false,
}: {
  items: string[];
  tone: "plain" | "violet";
  reverse?: boolean;
}) {
  const phrase = `${items.join("   ✺   ")}   ✺   `;
  const text = phrase.repeat(8);
  const pathId = `lp-wave-${tone}`;
  const wave = tone === "violet" ? WAVE_FALL : WAVE_RISE;
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    ref.current?.querySelectorAll("animate").forEach((node) => node.remove());
  }, []);

  return (
    <div className={`lp-wave is-${tone}${reverse ? " is-reverse" : ""}`}>
      <svg ref={ref} viewBox="0 0 1600 200" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <path id={pathId} d={wave} />
        </defs>
        <path className="lp-wave-band" d={wave} />
        <text className="lp-wave-text">
          <textPath href={`#${pathId}`} startOffset={reverse ? "-40%" : "0%"}>
            {text}
            <animate
              attributeName="startOffset"
              from={reverse ? "-40%" : "0%"}
              to={reverse ? "0%" : "-40%"}
              dur="28s"
              repeatCount="indefinite"
            />
          </textPath>
        </text>
      </svg>
    </div>
  );
}
