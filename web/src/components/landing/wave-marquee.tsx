"use client";

import { useEffect, useRef } from "react";

const WAVE =
  "M-80 78 C 80 18, 200 138, 360 78 S 640 18, 800 78 S 1080 138, 1240 78 S 1520 18, 1680 78";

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
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    ref.current?.querySelectorAll("animate").forEach((node) => node.remove());
  }, []);

  return (
    <div className={`lp-wave is-${tone}${reverse ? " is-reverse" : ""}`}>
      <svg ref={ref} viewBox="0 0 1600 156" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <path id={pathId} d={WAVE} />
        </defs>
        <path className="lp-wave-band" d={WAVE} />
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
