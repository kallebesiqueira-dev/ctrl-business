import { cn } from "@/lib/utils";

export function AuthBrand({
  className,
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <span
        className="flex size-12 shrink-0 items-center justify-center rounded-[15px] bg-ink text-white shadow-[0_10px_24px_-12px_rgb(0_0_0_/_0.7)]"
        aria-hidden
      >
        <svg
          viewBox="0 0 24 24"
          className="size-[26px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M17 6.5a4.3 4.3 0 0 0-3.8-2H11a3.5 3.5 0 0 0 0 7h2a3.5 3.5 0 0 1 0 7h-2.3A4.3 4.3 0 0 1 7 16.5" />
          <path d="M12 2.5v19" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "text-[18px] font-bold tracking-tight",
            inverted ? "text-white" : "text-ink"
          )}
        >
          CTRL<sup className="text-[10px] font-semibold">®</sup>
        </span>
        <span
          className={cn(
            "mt-1 text-[13px] font-medium",
            inverted ? "text-white/80" : "text-ink-soft"
          )}
        >
          Business
        </span>
      </span>
    </span>
  );
}
