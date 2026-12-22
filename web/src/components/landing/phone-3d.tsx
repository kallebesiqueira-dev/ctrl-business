"use client";

import { useRef, type PointerEvent } from "react";

export function Phone3D({
  src,
  pills,
}: {
  src: string;
  pills: string[];
}) {
  const ref = useRef<HTMLDivElement>(null);

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = node.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const ny = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    node.style.setProperty("--phone-x", `${(-ny * 8).toFixed(2)}deg`);
    node.style.setProperty("--phone-y", `${(nx * 10).toFixed(2)}deg`);
    node.classList.add("is-hot");
  };

  const leave = () => {
    const node = ref.current;
    if (!node) return;
    node.style.setProperty("--phone-x", "0deg");
    node.style.setProperty("--phone-y", "0deg");
    node.classList.remove("is-hot");
  };

  return (
    <div ref={ref} className="lp-phone3d" onPointerMove={move} onPointerLeave={leave}>
      <div className="lp-phone3d-orbit">
        <div className="lp-phone3d-body">
          <span className="lp-phone-btn is-silent" aria-hidden="true" />
          <span className="lp-phone-btn is-vol-up" aria-hidden="true" />
          <span className="lp-phone-btn is-vol-down" aria-hidden="true" />
          <span className="lp-phone-btn is-power" aria-hidden="true" />
          <div className="lp-phone-screen">
            <span className="lp-phone-island" aria-hidden="true">
              <i />
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" width={390} height={844} />
            <span className="lp-phone-home" aria-hidden="true" />
          </div>
        </div>
        {pills.map((pill, index) => (
          <span key={pill} className={`lp-phone-pill is-${index + 1}`} data-speed={index === 1 ? "0.45" : "0.28"}>
            {pill}
          </span>
        ))}
      </div>
    </div>
  );
}
