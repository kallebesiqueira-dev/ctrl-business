"use client";

import dynamic from "next/dynamic";

/* maplibre-gl touches browser APIs — load it client-side only. */
export const LeadsMapLazy = dynamic(
  () => import("./leads-map").then((m) => m.LeadsMap),
  {
    ssr: false,
    loading: () => (
      <div className="h-96 w-full animate-pulse rounded-xl2 bg-surface" />
    ),
  }
);
