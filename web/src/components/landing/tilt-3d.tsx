"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

export function Tilt3D({
  children,
  className = "",
  max = 11,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = node.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const ny = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    node.style.setProperty("--tilt-x", `${(-ny * max).toFixed(2)}deg`);
    node.style.setProperty("--tilt-y", `${(nx * max).toFixed(2)}deg`);
    node.style.setProperty("--sheen-x", `${((nx + 0.5) * 100).toFixed(1)}%`);
    node.style.setProperty("--sheen-y", `${((ny + 0.5) * 100).toFixed(1)}%`);
    node.classList.add("is-tilting");
  };

  const leave = () => {
    const node = ref.current;
    if (!node) return;
    node.style.setProperty("--tilt-x", "0deg");
    node.style.setProperty("--tilt-y", "0deg");
    node.classList.remove("is-tilting");
  };

  return (
    <div ref={ref} className={`lp-tilt3d ${className}`.trim()} onPointerMove={move} onPointerLeave={leave}>
      <div className="lp-tilt3d-inner">{children}</div>
      <span className="lp-tilt3d-sheen" aria-hidden="true" />
    </div>
  );
}
