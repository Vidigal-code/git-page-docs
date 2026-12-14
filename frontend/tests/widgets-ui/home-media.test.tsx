// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { DEFAULT_HOME_MOTION, type ContentTypeRouteConfig, type HomeDocument, type HomeMotion } from "@/entities/docs";
import { homeActionFeedback, homeEntranceTransition, homeHiddenState, homeSectionViewport } from "@/widgets/docs-shell/model/home-motion";
import { HomeContainer } from "@/widgets/docs-shell/ui/content-type-containers/home-container";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams("version=0.0.5&id=100"),
}));

const STILL: HomeMotion = { ...DEFAULT_HOME_MOTION, enabled: false };
const EMPTY: HomeDocument = { title: "My project", motion: STILL, align: "auto", mediaPosition: "end", fullHeight: true, actions: [], features: [], sections: [], issues: [] };
const ROUTE: ContentTypeRouteConfig = { id: 100, title: { en: "Cover" } };
const FRAME = { language: "pt", fullscreenExpandLabel: "Fullscreen", fullscreenCloseLabel: "Close" } as const;
const YOUTUBE = { url: "https://www.youtube.com/embed/dQw4w9WgXcQ", provider: "youtube" } as const;

function show(document: Partial<HomeDocument>, props: Partial<Parameters<typeof HomeContainer>[0]> = {}) {
  return render(<HomeContainer {...FRAME} document={{ ...EMPTY, ...document }} config={ROUTE} {...props} />);
}

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => undefined, removeEventListener: () => undefined }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("plays the video of a platform in its player, kept apart from the page", () => {
  show({ video: { ...YOUTUBE, title: "Tour" } });
  const player = screen.getByTestId("home-video") as HTMLIFrameElement;

  expect(player.tagName).toBe("IFRAME");
  expect(player.src).toBe(YOUTUBE.url);
  expect(player.title).toBe("Tour");
  expect(player.dataset.provider).toBe("youtube");
  expect(player.getAttribute("sandbox")).toContain("allow-scripts");
  expect(player.getAttribute("sandbox")).not.toContain("allow-top-navigation");
  expect(player.getAttribute("referrerpolicy")).toBe("strict-origin-when-cross-origin");
  expect(player.getAttribute("loading")).toBe("lazy");
});

it("names a player without a title with the text of the language menu", () => {
  show({ video: YOUTUBE }, { langmenu: { pt: { homeVideo: "Vídeo de introdução" } } as never });

  expect((screen.getByTestId("home-video") as HTMLIFrameElement).title).toBe("Vídeo de introdução");
});

it("keeps the browser's own player for a video file", () => {
  show({ video: { url: "https://files.example.com/introduction.mp4" } });

  expect(screen.getByTestId("home-video").tagName).toBe("VIDEO");
});

it("plays an audio file under the introduction, with the browser's own controls", () => {
  show({ audio: { url: "https://files.example.com/welcome.mp3", title: "Welcome" } });
  const audio = screen.getByTestId("home-audio") as HTMLAudioElement;

  expect(audio.tagName).toBe("AUDIO");
  expect(audio.getAttribute("src")).toBe("https://files.example.com/welcome.mp3");
  expect(audio.hasAttribute("controls")).toBe(true);
  expect(audio.getAttribute("aria-label")).toBe("Welcome");
});

it("plays the audio of a platform in its player", () => {
  show({ audio: { url: "https://open.spotify.com/embed/episode/4rOoJ6Egrf8K2IrywzwOMk", provider: "spotify" } }, { langmenu: { pt: { homeAudio: "Áudio" } } as never });
  const player = screen.getByTestId("home-audio") as HTMLIFrameElement;

  expect(player.tagName).toBe("IFRAME");
  expect(player.dataset.kind).toBe("audio");
  expect(player.title).toBe("Áudio");
});

it("shows a section of audio and a section with the video of a platform", () => {
  show({
    sections: [
      { type: "audio", title: "Listen", audio: { url: "https://files.example.com/welcome.mp3" } },
      { type: "video", title: "Watch", video: { url: "https://player.vimeo.com/video/76979871", provider: "vimeo" } },
    ],
  });

  expect(screen.getByTestId("home-section-audio").getAttribute("aria-label")).toBe("Listen");
  expect(screen.getByTestId("home-section-video").tagName).toBe("IFRAME");
  expect((screen.getByTestId("home-section-video") as HTMLIFrameElement).title).toBe("Watch");
});

it("tells each effect where a part starts from", () => {
  expect(homeHiddenState({ ...DEFAULT_HOME_MOTION, effect: "rise", distance: 20 })).toEqual({ opacity: 0, y: 20 });
  expect(homeHiddenState({ ...DEFAULT_HOME_MOTION, effect: "slide", distance: 20 })).toEqual({ opacity: 0, x: -20 });
  expect(homeHiddenState({ ...DEFAULT_HOME_MOTION, effect: "zoom", distance: 20 })).toEqual({ opacity: 0, scale: 0.8 });
  expect(homeHiddenState({ ...DEFAULT_HOME_MOTION, effect: "zoom", distance: 200 })).toEqual({ opacity: 0, scale: 0 });
  expect(homeHiddenState({ ...DEFAULT_HOME_MOTION, effect: "fade" })).toEqual({ opacity: 0 });
});

it("paces the entrance, the sections and the calls to action as the motion says", () => {
  const motion: HomeMotion = { ...DEFAULT_HOME_MOTION, duration: 1, delay: 0.5, stagger: 0.25, ease: "linear", once: false, amount: 0.4, hoverLift: 5, pressScale: 0.9 };

  expect(homeEntranceTransition(motion, 2)).toEqual({ duration: 1, delay: 1, ease: "linear" });
  expect(homeEntranceTransition(DEFAULT_HOME_MOTION, 0).ease).toEqual([0.22, 1, 0.36, 1]);
  expect(homeSectionViewport(motion)).toEqual({ once: false, amount: 0.4 });
  expect(homeActionFeedback(motion)).toEqual({ whileHover: { y: -5 }, whileTap: { scale: 0.9 } });
  expect(homeActionFeedback(STILL)).toEqual({});
});

it("marks each part with the effect it enters with, and a section with its own", () => {
  show({
    motion: { ...DEFAULT_HOME_MOTION, effect: "fade" },
    sections: [
      { type: "text", title: "As the cover" },
      { type: "text", title: "Its own way", motion: { ...DEFAULT_HOME_MOTION, effect: "zoom" } },
      { type: "text", title: "Still", motion: STILL },
    ],
  });
  const effectOf = (testIdIndex: number) => (screen.getAllByTestId("home-section")[testIdIndex].parentElement as HTMLElement).dataset.motionEffect;

  expect((screen.getByTestId("home-title").parentElement as HTMLElement).dataset.motionEffect).toBe("fade");
  expect(effectOf(0)).toBe("fade");
  expect(effectOf(1)).toBe("zoom");
  expect(effectOf(2)).toBeUndefined();
  expect(screen.getByTestId("home-container").dataset.motion).toBe("on");
});
