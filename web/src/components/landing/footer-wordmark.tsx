"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";

const MoltenPurple = dynamic(() => import("./molten-purple"), { ssr: false, loading: () => null });

function canUseMolten() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

function subscribe() {
  return () => undefined;
}

export function FooterWordmark() {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const ok = useSyncExternalStore(subscribe, canUseMolten, () => false);

  useEffect(() => {
    const node = ref.current;
    if (!node || !ok) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [ok]);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const onMove = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect();
      node.style.setProperty("--lp-mx", `${((event.clientX - rect.left) / Math.max(rect.width, 1)) * 100}%`);
      node.style.setProperty("--lp-my", `${((event.clientY - rect.top) / Math.max(rect.height, 1)) * 100}%`);
      node.classList.add("is-hot");
    };
    const onLeave = () => node.classList.remove("is-hot");
    node.addEventListener("pointermove", onMove);
    node.addEventListener("pointerleave", onLeave);
    return () => {
      node.removeEventListener("pointermove", onMove);
      node.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={ref} className="lp-footer-word" aria-hidden="true">
      <div className="lp-footer-word-fill">{ok && near ? <MoltenPurple hostRef={ref} /> : null}</div>
      <svg className="lp-footer-word-mask" viewBox="0 0 1000 118" preserveAspectRatio="none">
        <defs>
          <mask id="lp-footer-knockout" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="118">
            <rect width="1000" height="118" fill="#fff" />
            <text
              x="500"
              y="104"
              textAnchor="middle"
              textLength="992"
              lengthAdjust="spacingAndGlyphs"
              fill="#000"
              fontSize="138"
              fontWeight="900"
            >
              CTRL  BUSINESS
            </text>
            <text className="lp-footer-reg" x="336" y="48" textAnchor="start" fill="#000">
              ®
            </text>
          </mask>
        </defs>
        <rect width="1000" height="118" mask="url(#lp-footer-knockout)" />
      </svg>
    </div>
  );
}
