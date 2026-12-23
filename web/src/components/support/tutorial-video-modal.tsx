"use client";

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import { TutorialVideoPlayer } from "@/components/support/tutorial-video-player";

export function TutorialVideoModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const t = useTranslations("help.videoTutorial");
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previouslyFocused.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = dialogRef.current;
    const focusableSelector =
      'button:not([disabled]), a[href], video, input, select, textarea, [tabindex]:not([tabindex="-1"])';
    dialog?.querySelector<HTMLElement>("button")?.focus();

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const items = Array.from(dialog.querySelectorAll<HTMLElement>(focusableSelector));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKey);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = originalOverflow;
      previouslyFocused.current?.focus();
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-3 sm:items-center">
      <button
        type="button"
        className="absolute inset-0 bg-[#17141f]/40"
        aria-label={t("close")}
        onClick={onClose}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-testid="tutorial-video-modal"
        className="relative z-[1] flex max-h-[min(92vh,860px)] w-full max-w-3xl flex-col overflow-hidden rounded-[24px] bg-white elev-modal"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[rgb(15_23_42_/_0.08)] px-5 py-4">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wide text-brand-700">
              {t("eyebrow")}
            </p>
            <h2 id={titleId} className="mt-1 text-lg font-bold text-ink">
              {t("title")}
            </h2>
            <p className="mt-1 text-sm text-ink-soft">{t("description")}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-ink-faint hover:bg-surface-strong hover:text-ink"
            aria-label={t("close")}
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          <TutorialVideoPlayer />
          <div className="mt-4">
            <Link
              href="/app/help"
              onClick={onClose}
              className="ui-lift inline-flex items-center rounded-full border border-[rgb(15_23_42_/_0.08)] bg-white px-4 py-2 text-xs font-semibold text-ink hover:border-brand-200 hover:text-brand-700"
            >
              {t("openHelp")}
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
