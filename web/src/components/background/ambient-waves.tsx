"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";

const LineWaves = dynamic(() => import("./line-waves"), { ssr: false, loading: () => null });

const BRAND = "#7c3aed";

function useAfterIdle() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const start = () => setReady(true);
    if (typeof requestIdleCallback === "function") {
      const id = requestIdleCallback(start, { timeout: 1200 });
      return () => cancelIdleCallback(id);
    }
    const id = window.setTimeout(start, 200);
    return () => window.clearTimeout(id);
  }, []);
  return ready;
}

type WavesEnv = { ok: boolean; mobile: boolean };

const SERVER: WavesEnv = { ok: false, mobile: false };
let cached: WavesEnv | null = null;
let cachedKey = "";

function supportsWebGL2() {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

function read(): WavesEnv {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = window.matchMedia("(max-width: 767px)").matches;
  const key = `${reduced}|${mobile}`;
  if (cached && key === cachedKey) return cached;
  cachedKey = key;
  cached = { ok: !reduced && supportsWebGL2(), mobile };
  return cached;
}

function subscribe(listener: () => void) {
  const queries = [
    window.matchMedia("(prefers-reduced-motion: reduce)"),
    window.matchMedia("(max-width: 767px)"),
  ];
  for (const query of queries) query.addEventListener("change", listener);
  return () => {
    for (const query of queries) query.removeEventListener("change", listener);
  };
}

function useWavesEnv() {
  return useSyncExternalStore(subscribe, read, () => SERVER);
}

/** Mixes a hex color with white: amount is the share of the color (0..1). */
function tint(hex: string, amount: number) {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!match) return hex;
  const brand = Number.parseInt(match[1], 16);
  const channel = (shift: number) =>
    Math.round(((brand >> shift) & 255) * amount + 255 * (1 - amount));
  return `#${[16, 8, 0].map((shift) => channel(shift).toString(16).padStart(2, "0")).join("")}`;
}

/**
 * Full-page React Bits LineWaves, matching Agenda Easy's AuthWaves.
 * `auth` is the interactive login/register field; `panel` is quieter behind the dashboard.
 */
export function AmbientWaves({ variant = "auth" }: { variant?: "auth" | "panel" | "landing" }) {
  const env = useWavesEnv();
  const idle = useAfterIdle();
  if (!env.ok || !idle) return null;
  const panel = variant === "panel";
  const landing = variant === "landing";
  return (
    <div className="ambient-waves" aria-hidden>
      <LineWaves
        color1={landing ? "#c4b5fd" : tint(BRAND, 0.55)}
        color2={landing ? "#7c3aed" : tint(BRAND, 0.3)}
        color3={landing ? "#a855f7" : tint(BRAND, 0.75)}
        speed={landing ? 0.28 : panel ? 0.22 : 0.3}
        lineCount={landing ? (env.mobile ? 22 : 64) : panel ? (env.mobile ? 16 : 48) : env.mobile ? 22 : 72}
        maxDevicePixelRatio={panel || landing ? 1.25 : 1.5}
        lineWidth={landing ? 1.45 : 1.3}
        highlight={1}
        warpIntensity={1}
        rotation={-33}
        enableMouseInteraction={!panel && !landing}
        colorCycleSpeed={1}
        glow={0.18}
        brightness={landing ? 1.15 : 1}
        highlightWidth={1}
        warpScale={1}
        edgeFade={0}
        mouseInfluence={panel || landing ? 0 : 2}
        clickRipple={!panel && !landing}
        intro
        lightMode={!landing}
        opacity={landing ? 0.46 : panel ? 0.22 : 0.45}
      />
    </div>
  );
}
