// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { DEFAULT_HOME_MOTION, type ContentTypeRouteConfig, type HomeDocument } from "@/entities/docs";
import { HomeContainer } from "@/widgets/docs-shell/ui/content-type-containers/home-container";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams("version=0.0.5&theme=aurora-dark&only=home&id=100"),
}));

const DOCUMENT: HomeDocument = {
  eyebrow: "Documentation",
  title: "My project",
  subtitle: "What it does",
  introduction: "What the reader finds here.",
  command: "npm install my-project",
  motion: DEFAULT_HOME_MOTION,
  align: "auto",
  mediaPosition: "end",
  fullHeight: true,
  sections: [],
  css: "color: red;",
  darkCss: "color: white;",
  actions: [
    { label: "Open", route: 7, style: "primary", open: "direct", icon: "FiBookOpen" },
    { label: "GitHub", url: "https://github.com/me/project", style: "secondary", open: "newTab", lightCss: "color: black;" },
  ],
  video: { url: "https://cdn.example.com/intro.mp4", title: "Introduction", poster: "https://cdn.example.com/intro.jpg", captions: "https://cdn.example.com/intro.vtt" },
  features: [{ title: "Fast", description: "One command.", icon: "FiZap" }, { title: "Open" }],
  issues: [],
};

/** A cover whose configuration says nothing. */
const EMPTY: HomeDocument = { motion: DEFAULT_HOME_MOTION, align: "auto", mediaPosition: "end", fullHeight: true, actions: [], features: [], sections: [], issues: [] };

const ROUTE: ContentTypeRouteConfig = { id: 100, title: { en: "Cover of the route" } };
const FRAME = { language: "pt", fullscreenExpandLabel: "Fullscreen", fullscreenCloseLabel: "Close" } as const;

function show(document: HomeDocument = DOCUMENT, props: Partial<Parameters<typeof HomeContainer>[0]> = {}) {
  return render(<HomeContainer {...FRAME} document={document} config={ROUTE} {...props} />);
}

/** Answers the media query of narrow screens; the video reads it once it is on screen. */
function stubScreen(narrow: boolean) {
  vi.stubGlobal("matchMedia", () => ({ matches: narrow, addEventListener: () => undefined, removeEventListener: () => undefined }));
}

const cover = () => screen.getByTestId("home-container");
const actions = () => screen.getAllByTestId("home-action") as HTMLAnchorElement[];
const video = () => screen.getByTestId("home-video") as HTMLVideoElement;

beforeEach(() => stubScreen(false));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("shows the introduction of the documentation: eyebrow, title, subtitle, introduction and command", () => {
  show();

  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("My project");
  expect(cover().textContent).toContain("Documentation");
  expect(cover().textContent).toContain("What it does");
  expect(screen.getByTestId("home-introduction").textContent).toBe("What the reader finds here.");
  expect(screen.getByTestId("home-command").textContent).toBe("npm install my-project");
});

it("opens a page of the documentation in the language of the reader, keeping the version and the theme", () => {
  show();
  const [page] = actions();
  const address = new URL(page.href);

  expect(page.textContent).toBe("Open");
  expect(page.dataset.style).toBe("primary");
  expect(page.target).toBe("");
  expect(Object.fromEntries(address.searchParams)).toEqual({ version: "0.0.5", theme: "aurora-dark", id: "7", menu: "pt" });
});

it("opens a web address beside the documentation", () => {
  show();
  const address = actions()[1];

  expect(address.href).toBe("https://github.com/me/project");
  expect(address.dataset.style).toBe("secondary");
  expect(address.target).toBe("_blank");
  expect(address.rel).toBe("noopener noreferrer");
});

it("applies the CSS of the cover and of an action for the mode in use", () => {
  show(DOCUMENT, { isDarkMode: true });
  expect(cover().style.color).toBe("white");
  cleanup();

  show(DOCUMENT, { isDarkMode: false });
  expect(cover().style.color).toBe("red");
  expect(actions()[1].style.color).toBe("black");
});

it("plays the video with its poster and its captions, in the language of the reader", () => {
  show();
  const track = video().querySelector("track") as HTMLTrackElement;

  expect(video().getAttribute("src")).toBe("https://cdn.example.com/intro.mp4");
  expect(video().getAttribute("poster")).toBe("https://cdn.example.com/intro.jpg");
  expect(video().getAttribute("aria-label")).toBe("Introduction");
  expect(video().controls).toBe(true);
  expect(track.getAttribute("src")).toBe("https://cdn.example.com/intro.vtt");
  expect(track.getAttribute("srclang")).toBe("pt");
  expect(cover().dataset.hasVideo).toBe("true");
});

it("keeps the video in the page on a wide screen", () => {
  show();
  const requestFullscreen = vi.fn(async () => undefined);
  video().requestFullscreen = requestFullscreen;

  fireEvent.play(video());

  expect(requestFullscreen).not.toHaveBeenCalled();
  expect(video().hasAttribute("playsinline")).toBe(true);
});

it("opens the video in fullscreen as soon as it plays on a narrow screen", () => {
  stubScreen(true);
  show();
  const requestFullscreen = vi.fn(async () => undefined);
  video().requestFullscreen = requestFullscreen;

  fireEvent.play(video());

  expect(requestFullscreen).toHaveBeenCalledOnce();
  expect(video().hasAttribute("playsinline")).toBe(false);
});

it("names a video without a title with the text of the language menu and gives it the empty captions of the site", () => {
  show({ ...DOCUMENT, video: { url: "https://cdn.example.com/intro.mp4" } }, { langmenu: { pt: { homeVideo: "Vídeo de introdução" } } as never });

  expect(video().getAttribute("aria-label")).toBe("Vídeo de introdução");
  expect(video().querySelector("track")?.getAttribute("src")).toBe("/captions/empty.vtt");
});

it("lists the highlights", () => {
  show();
  const features = screen.getAllByTestId("home-feature");

  expect(features.map((feature) => within(feature).getByRole("heading", { level: 3 }).textContent)).toEqual(["Fast", "Open"]);
  expect(features[0].textContent).toContain("One command.");
});

it("copies the command and says so", async () => {
  const writeText = vi.fn(async () => undefined);
  vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
  show();
  const copy = screen.getByTestId("home-copy-command");
  expect(copy.getAttribute("aria-label")).toBe("Copy the command");
  expect(copy.dataset.done).toBeUndefined();

  fireEvent.click(copy);

  expect(writeText).toHaveBeenCalledWith("npm install my-project");
  await waitFor(() => expect(copy.getAttribute("aria-label")).toBe("Copied"));
  expect(copy.dataset.done).toBe("");
});

it("is a cover with only a title when the configuration says nothing else", () => {
  show({ ...EMPTY, motion: { ...DEFAULT_HOME_MOTION, enabled: false } });

  expect(screen.getByTestId("home-title").textContent).toBe("Cover of the route");
  expect(screen.queryByTestId("home-action")).toBeNull();
  expect(screen.queryByTestId("home-video")).toBeNull();
  expect(screen.queryByTestId("home-feature")).toBeNull();
  expect(screen.queryByTestId("home-command")).toBeNull();
  expect(cover().dataset.hasVideo).toBe("false");
  expect(cover().dataset.motion).toBe("off");
});

it("shows the problems of the configuration to the reader", () => {
  show({ ...EMPTY, issues: ['home.json: "title" must be text'] });

  const alert = screen.getByRole("alert");
  expect(alert.textContent).toContain("Problems found in the cover configuration");
  expect(alert.textContent).toContain('home.json: "title" must be text');
});

it("shows nothing but the frame while the cover is not loaded", () => {
  render(<HomeContainer {...FRAME} document={undefined} />);

  expect(cover()).toBeTruthy();
  expect(screen.queryByTestId("home-title")).toBeNull();
  expect(screen.queryByTestId("home-action")).toBeNull();
});
