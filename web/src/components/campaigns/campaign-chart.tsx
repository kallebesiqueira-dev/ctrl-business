"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";

export function CampaignChart({
  points,
}: {
  points: Array<{ key: string; labelMonth: number; openRate: number; sent: number }>;
}) {
  const t = useTranslations("campaigns");
  const locale = useLocale();
  const [hover, setHover] = useState<number | null>(null);
  const width = 520;
  const height = 196;
  const padX = 32;
  const padY = 22;
  const max = Math.max(10, ...points.map((point) => point.openRate));
  const coords = points.map((point, index) => {
    const x = padX + (index * (width - padX * 2)) / Math.max(1, points.length - 1);
    const y = height - padY - (point.openRate / max) * (height - padY * 2);
    return { ...point, x, y };
  });
  const line = coords.map((point) => `${point.x},${point.y}`).join(" ");
  const area = `${padX},${height - padY} ${line} ${coords[coords.length - 1]?.x ?? padX},${height - padY}`;
  const active = hover == null ? null : coords[hover];

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-44 w-full" role="img" aria-label={t("trend")}>
        <defs>
          <linearGradient id="campaign-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
          const y = height - padY - tick * (height - padY * 2);
          return (
            <g key={tick}>
              <line x1={padX} x2={width - padX} y1={y} y2={y} stroke="#efeaf8" />
              <text x={4} y={y + 3} className="fill-[#8c8699] text-[10px]">
                {Math.round(max * tick)}%
              </text>
            </g>
          );
        })}
        <polygon points={area} fill="url(#campaign-area)" />
        <polyline points={line} fill="none" stroke="#7C3AED" strokeWidth="2.5" />
        {coords.map((point, index) => (
          <circle
            key={point.key}
            cx={point.x}
            cy={point.y}
            r={hover === index ? 5 : 3.5}
            fill="#7C3AED"
            onMouseEnter={() => setHover(index)}
            onMouseLeave={() => setHover(null)}
          />
        ))}
        {coords.map((point) => (
          <text
            key={`${point.key}-label`}
            x={point.x}
            y={height - 2}
            textAnchor="middle"
            className="fill-[#8c8699] text-[10px]"
          >
            {new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "it-IT", {
              month: "short",
            }).format(new Date(Date.UTC(2026, point.labelMonth, 1)))}
          </text>
        ))}
      </svg>
      {active && (
        <div className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 rounded-full bg-brand-600 px-3 py-1 text-[11px] font-semibold text-white">
          {t("openTooltip", { rate: active.openRate })}
        </div>
      )}
    </div>
  );
}
