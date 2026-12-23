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
      ["0:07", 7, "home"],
      ["0:22", 22, "prospecting"],
      ["0:39", 39, "leads"],
      ["0:57", 57, "messages"],
      ["1:09", 69, "calendar"],
      ["1:23", 83, "segments"],
      ["1:35", 95, "help"],
    ]);
  });

  it("maps playback time to the current chapter", () => {
    expect(chapterAtTime(0)).toBe("home");
    expect(chapterAtTime(7)).toBe("home");
    expect(chapterAtTime(22)).toBe("prospecting");
    expect(chapterAtTime(94.9)).toBe("segments");
    expect(chapterAtTime(95)).toBe("help");
  });
});
