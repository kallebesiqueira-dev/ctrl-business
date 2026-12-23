export const TUTORIAL_VIDEO_SRC = "/videos/ctrl-business-tutorial-it.mp4";

export const TUTORIAL_CHAPTERS = [
  { id: "home", start: 7, timeLabel: "0:07" },
  { id: "prospecting", start: 22, timeLabel: "0:22" },
  { id: "leads", start: 39, timeLabel: "0:39" },
  { id: "messages", start: 57, timeLabel: "0:57" },
  { id: "calendar", start: 69, timeLabel: "1:09" },
  { id: "segments", start: 83, timeLabel: "1:23" },
  { id: "help", start: 95, timeLabel: "1:35" },
] as const;

export type TutorialChapterId = (typeof TUTORIAL_CHAPTERS)[number]["id"];

export function chapterAtTime(currentTime: number): TutorialChapterId {
  let active: TutorialChapterId = TUTORIAL_CHAPTERS[0].id;
  for (const chapter of TUTORIAL_CHAPTERS) {
    if (currentTime + 0.05 >= chapter.start) active = chapter.id;
  }
  return active;
}
