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
  return (
    <div className="journey-board mt-5 rounded-[20px] px-6 py-5">
      <div className="hidden items-start md:flex">
        {steps.map((step, index) => (
          <div key={step.key} className="contents">
            <JourneyNode step={step} />
            {index < steps.length - 1 && (
              <JourneyConnector emerald={index === steps.length - 2} delay={index * 1.2} />
            )}
          </div>
        ))}
      </div>

      <ol className="grid grid-cols-2 gap-4 md:hidden">
        {steps.map((step) => (
          <JourneyNode key={step.key} step={step} />
        ))}
      </ol>
    </div>
  );
}

function JourneyConnector({ emerald, delay }: { emerald: boolean; delay: number }) {
  const stroke = emerald ? "#10B981" : "#7C3AED";
  return (
    <div className="relative mt-[25px] h-2 min-w-3 flex-1 px-1">
      <svg viewBox="0 0 100 8" preserveAspectRatio="none" className="h-2 w-full overflow-visible" aria-hidden>
        <circle cx="3" cy="4" r="2.4" fill="#fff" stroke={stroke} strokeWidth="1.4" />
        <path
          d="M 8 4 L 92 4"
          fill="none"
          stroke={stroke}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="5 5"
          className="journey-wire-flow"
          vectorEffect="non-scaling-stroke"
        />
        <circle cx="97" cy="4" r="2.4" fill="#fff" stroke={emerald ? "#10B981" : "#7C3AED"} strokeWidth="1.4" />
      </svg>
      <span
        className="journey-wire-packet absolute top-1/2 size-2 -translate-y-1/2 rounded-full"
        style={{
          background: emerald ? "#34D399" : "#A78BFA",
          boxShadow: emerald ? "0 0 8px #10B981" : "0 0 8px #7C3AED",
          animationDelay: `${delay}s`,
        }}
      />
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
    <div className="relative flex h-[6.7rem] w-[58px] shrink-0 flex-col items-center text-center">
      <Link href={step.href} className="flex flex-col items-center">
        <span
          className={`relative z-10 flex size-[58px] items-center justify-center rounded-full ring-4 ring-white ${
            step.tone === "green" ? "bg-emerald-50 text-emerald-600" : "bg-brand-50 text-brand-600"
          }`}
        >
          <Icon className="size-[25px]" strokeWidth={1.9} />
        </span>
        <span className="absolute top-[4.15rem] left-1/2 flex min-h-[2.4rem] w-[7.4rem] -translate-x-1/2 items-start justify-center text-xs font-semibold leading-tight text-ink">
          {step.label}
        </span>
      </Link>
    </div>
  );
}
