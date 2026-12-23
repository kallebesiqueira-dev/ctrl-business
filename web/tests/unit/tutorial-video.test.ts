import { describe, expect, it } from "vitest";
import {
  TUTORIAL_CHAPTERS,
  TUTORIAL_VIDEO_SRC,
  chapterAtTime,
} from "@/lib/tutorial-video";

describe("platform tutorial video", () => {
  it("points at the static Italian walkthrough asset", () => {
    expect(TUTORIAL_VIDEO_SRC).toBe("/videos/ctrl-business-tutorial-it.mp4");
  });

  it("exposes the seven guided chapters at the published timestamps", () => {
    expect(TUTORIAL_CHAPTERS.map((chapter) => [chapter.timeLabel, chapter.start, chapter.id])).toEqual([
      ["0:08", 8, "home"],
      ["0:22", 22, "prospecting"],
      ["0:40", 40, "leads"],
      ["0:57", 57, "messages"],
      ["1:10", 70, "calendar"],
      ["1:23", 83, "segments"],
      ["1:36", 96, "help"],
    ]);
  });

  it("maps playback time to the current chapter", () => {
    expect(chapterAtTime(0)).toBe("home");
    expect(chapterAtTime(8)).toBe("home");
    expect(chapterAtTime(22)).toBe("prospecting");
    expect(chapterAtTime(95.9)).toBe("segments");
    expect(chapterAtTime(96)).toBe("help");
  });
});
