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

  return (
    <div ref={ref} className="lp-footer-word" aria-hidden="true">
      <div className="lp-footer-word-fill">{ok && near ? <MoltenPurple /> : null}</div>
      <svg className="lp-footer-word-mask" viewBox="0 0 1000 118" preserveAspectRatio="none">
        <defs>
          <mask id="lp-footer-knockout" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="118">
            <rect width="1000" height="118" fill="#fff" />
            <text x="500" y="108" textAnchor="middle" textLength="992" lengthAdjust="spacingAndGlyphs" fill="#000">
              CTRL® BUSINESS
            </text>
          </mask>
        </defs>
        <rect width="1000" height="118" mask="url(#lp-footer-knockout)" />
      </svg>
    </div>
  );
}
