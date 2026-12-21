import { describe, it, expect } from "vitest";
import { toEmbedUrl } from "@/lib/video-embed";

describe("video embed URL conversion", () => {
  it("converts YouTube watch and short URLs to nocookie embeds", () => {
    expect(toEmbedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"
    );
    expect(toEmbedUrl("https://youtu.be/dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"
    );
  });

  it("converts Vimeo URLs", () => {
    expect(toEmbedUrl("https://vimeo.com/123456789")).toBe(
      "https://player.vimeo.com/video/123456789"
    );
  });

  it("returns null for anything else (no arbitrary embeds)", () => {
    expect(toEmbedUrl("https://evil.example.com/watch?v=x")).toBeNull();
    expect(toEmbedUrl("https://example.com")).toBeNull();
  });
});
