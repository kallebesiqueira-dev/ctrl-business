import { cn } from "@/lib/utils";

/*
  Official CTRL Business logo (spec §3):
  black rounded square with a thick white dollar symbol,
  "CTRL®" on top and "Business" slightly smaller below.
  No extra taglines allowed.
*/
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-xl bg-ink text-card",
        className
      )}
      aria-hidden
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 6.5a4.3 4.3 0 0 0-3.8-2H11a3.5 3.5 0 0 0 0 7h2a3.5 3.5 0 0 1 0 7h-2.3A4.3 4.3 0 0 1 7 16.5" />
        <path d="M12 2.5v19" />
      </svg>
    </span>
  );
}

export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark className={light ? "bg-card text-ink" : undefined} />
      <span className="flex flex-col leading-none">
        <span className={cn("text-[15px] font-bold tracking-tight", light ? "text-card" : "text-ink")}>
          CTRL<sup className="text-[9px] font-semibold">®</sup>
        </span>
        <span className={cn("mt-0.5 text-[12px] font-medium", light ? "text-card/80" : "text-ink-soft")}>
          Business
        </span>
      </span>
    </span>
  );
}
