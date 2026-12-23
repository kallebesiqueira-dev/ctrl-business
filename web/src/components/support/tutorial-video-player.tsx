"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
  TUTORIAL_CHAPTERS,
  TUTORIAL_VIDEO_SRC,
  chapterAtTime,
  type TutorialChapterId,
} from "@/lib/tutorial-video";
import { cn } from "@/lib/utils";

export function TutorialVideoPlayer({
  className,
}: {
  className?: string;
}) {
  const t = useTranslations("help.videoTutorial");
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeChapter, setActiveChapter] = useState<TutorialChapterId>(
    TUTORIAL_CHAPTERS[0].id
  );

  function seekTo(start: number, chapterId: TutorialChapterId) {
    const video = videoRef.current;
    if (!video) return;
    const apply = () => {
      video.currentTime = start;
      setActiveChapter(chapterId);
      void video.play().catch(() => undefined);
    };
    if (video.readyState >= HTMLMediaElement.HAVE_METADATA) apply();
    else video.addEventListener("loadedmetadata", apply, { once: true });
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div className="overflow-hidden rounded-xl border border-[rgb(15_23_42_/_0.08)] bg-[#111827]">
        <video
          ref={videoRef}
          data-testid="tutorial-video"
          className="aspect-video w-full"
          src={TUTORIAL_VIDEO_SRC}
          controls
          playsInline
          preload="metadata"
          aria-label={t("playerLabel")}
          onTimeUpdate={(event) => {
            setActiveChapter(chapterAtTime(event.currentTarget.currentTime));
          }}
        />
      </div>

      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label={t("chapters")}
      >
        {TUTORIAL_CHAPTERS.map((chapter) => {
          const selected = activeChapter === chapter.id;
          return (
            <button
              key={chapter.id}
              type="button"
              data-testid={`tutorial-chapter-${chapter.id}`}
              onClick={() => seekTo(chapter.start, chapter.id)}
              aria-pressed={selected}
              className={cn(
                "ui-lift rounded-full border px-3 py-1.5 text-left text-[11px] font-semibold",
                selected
                  ? "border-brand-300 bg-brand-50 text-brand-700"
                  : "border-[rgb(15_23_42_/_0.08)] bg-white text-ink-soft hover:border-brand-200 hover:text-ink"
              )}
            >
              <span className="tabular-nums text-ink-faint">{chapter.timeLabel}</span>
              <span className="mx-1.5 text-ink-faint">·</span>
              {t(`chapter.${chapter.id}`)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
