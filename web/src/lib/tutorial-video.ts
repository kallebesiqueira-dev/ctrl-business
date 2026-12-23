export const TUTORIAL_VIDEO_SRC = "/videos/ctrl-business-tutorial-it.mp4";

export const TUTORIAL_CHAPTERS = [
  { id: "home", start: 8, timeLabel: "0:08" },
  { id: "prospecting", start: 22, timeLabel: "0:22" },
  { id: "leads", start: 40, timeLabel: "0:40" },
  { id: "messages", start: 57, timeLabel: "0:57" },
  { id: "calendar", start: 70, timeLabel: "1:10" },
  { id: "segments", start: 83, timeLabel: "1:23" },
  { id: "help", start: 96, timeLabel: "1:36" },
] as const;

export type TutorialChapterId = (typeof TUTORIAL_CHAPTERS)[number]["id"];

export function chapterAtTime(currentTime: number): TutorialChapterId {
  let active: TutorialChapterId = TUTORIAL_CHAPTERS[0].id;
  for (const chapter of TUTORIAL_CHAPTERS) {
    if (currentTime + 0.05 >= chapter.start) active = chapter.id;
  }
  return active;
}
