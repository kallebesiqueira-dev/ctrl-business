"use client";

import Link from "next/link";
import {
  CalendarCheck,
  Filter,
  Handshake,
  Target,
  Users,
  type LucideIcon,
} from "lucide-react";

const ICONS = {
  prospect: Target,
  engage: Users,
  qualify: Filter,
  meet: CalendarCheck,
  close: Handshake,
} as const;

export type JourneyStepKey = keyof typeof ICONS;

export function JourneyWire({
  steps,
}: {
  steps: Array<{
    key: JourneyStepKey;
    href: string;
    label: string;
    tone: "purple" | "green";
  }>;
}) {
  const width = 1000;
  const height = 44;
  const y = 22;
  const points = steps.map((_, index) => 100 + index * 200);
  const gap = 34;
  const path = points
    .slice(0, -1)
    .map((x, index) => `M ${x + gap} ${y} L ${points[index + 1] - gap} ${y}`)
    .join(" ");
  const motionPath = points
    .map((x, index) => `${index === 0 ? "M" : "L"} ${x} ${y}`)
    .join(" ");

  return (
    <div className="mt-5">
      <div className="relative hidden md:block">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="pointer-events-none absolute inset-x-0 top-0 h-11 w-full overflow-visible"
          aria-hidden
        >
          <defs>
            <linearGradient
              id="journey-wire-grad"
              gradientUnits="userSpaceOnUse"
              x1="100"
              y1="22"
              x2="900"
              y2="22"
            >
              <stop offset="0%" stopColor="#7C3AED" />
              <stop offset="72%" stopColor="#9333EA" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
            <filter id="journey-wire-glow" x="-20%" y="-80%" width="140%" height="260%">
              <feGaussianBlur stdDeviation="2.4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path
            d={path}
            fill="none"
            stroke="url(#journey-wire-grad)"
            strokeWidth="3.2"
            strokeLinecap="round"
            className="journey-wire-base"
          />
          <path
            d={path}
            fill="none"
            stroke="url(#journey-wire-grad)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeDasharray="10 14"
            className="journey-wire-flow"
            filter="url(#journey-wire-glow)"
          />
          {points.map((x, index) => (
            <g key={steps[index].key}>
              {index > 0 && <circle cx={x - gap} cy={y} r="3.4" className="journey-wire-port" />}
              {index < points.length - 1 && (
                <circle cx={x + gap} cy={y} r="3.4" className="journey-wire-port" />
              )}
            </g>
          ))}
          <circle r="5" className="journey-wire-pulse" filter="url(#journey-wire-glow)">
            <animateMotion dur="5.5s" repeatCount="indefinite" path={motionPath} />
          </circle>
        </svg>

        <ol className="relative z-10 grid grid-cols-5">
          {steps.map((step) => (
            <JourneyNode key={step.key} step={step} />
          ))}
        </ol>
      </div>

      <ol className="grid grid-cols-2 gap-4 md:hidden">
        {steps.map((step) => (
          <JourneyNode key={step.key} step={step} />
        ))}
      </ol>
    </div>
  );
}

function JourneyNode({
  step,
}: {
  step: {
    key: JourneyStepKey;
    href: string;
    label: string;
    tone: "purple" | "green";
  };
}) {
  const Icon: LucideIcon = ICONS[step.key];
  return (
    <li className="flex flex-col items-center text-center">
      <Link href={step.href} className="flex flex-col items-center gap-2">
        <span
          className={`relative z-10 flex size-11 items-center justify-center rounded-full ring-4 ring-white ${
            step.tone === "green" ? "bg-emerald-50 text-emerald-600" : "bg-brand-50 text-brand-600"
          }`}
        >
          <Icon className="size-5" />
        </span>
        <span className="max-w-[9rem] text-xs font-semibold leading-tight text-ink">
          {step.label}
        </span>
      </Link>
    </li>
  );
}
