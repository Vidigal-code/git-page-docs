import { describe, expect, it } from "vitest";
import { resolveGuideVideo } from "@/page-slices/introduction-guide/model/guide-video";

describe("resolveGuideVideo", () => {
  it.each(["en", "pt"])("names the video, the poster and the captions narrated in %s", (language) => {
    expect(resolveGuideVideo("", language)).toEqual({
      language,
      src: `/videos/introduction-${language}.mp4`,
      poster: `/videos/introduction-${language}.jpg`,
      captions: `/videos/introduction-${language}.vtt`,
    });
  });

  it("plays the English narration with Spanish captions to a Spanish reader", () => {
    expect(resolveGuideVideo("", "es")).toEqual({
      language: "es",
      src: "/videos/introduction-en.mp4",
      poster: "/videos/introduction-en.jpg",
      captions: "/videos/introduction-es.vtt",
    });
  });

  it("puts the files under the base path of the site", () => {
    expect(resolveGuideVideo("/git-page-docs", "pt").src).toBe("/git-page-docs/videos/introduction-pt.mp4");
  });

  it("shows the English narration and captions to a language without its own", () => {
    const video = resolveGuideVideo("", "fr");

    expect(video.language).toBe("en");
    expect(video.captions).toBe("/videos/introduction-en.vtt");
  });
});
