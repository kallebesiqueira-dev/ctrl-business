"use client";

import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { TutorialVideoPlayer } from "@/components/support/tutorial-video-player";

export function FeaturedTutorialCard() {
  const t = useTranslations("help.videoTutorial");

  return (
    <Card className="p-5 sm:p-6" data-testid="featured-video-tutorial">
      <p className="text-[11px] font-bold uppercase tracking-wide text-brand-700">
        {t("eyebrow")}
      </p>
      <h2 className="mt-1 text-xl font-bold text-ink">{t("title")}</h2>
      <p className="mt-2 max-w-3xl text-sm text-ink-soft">{t("description")}</p>
      <div className="mt-4">
        <TutorialVideoPlayer />
      </div>
    </Card>
  );
}
