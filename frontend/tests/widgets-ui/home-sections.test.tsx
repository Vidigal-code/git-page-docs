// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { DEFAULT_HOME_MOTION, type ContentTypeRouteConfig, type HomeDocument, type HomeSection } from "@/entities/docs";
import { HomeContainer } from "@/widgets/docs-shell/ui/content-type-containers/home-container";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams("version=0.0.5&theme=aurora-dark&id=100"),
}));

const EMPTY: HomeDocument = { title: "My project", motion: { ...DEFAULT_HOME_MOTION, enabled: false }, align: "auto", mediaPosition: "end", fullHeight: true, actions: [], features: [], sections: [], issues: [] };

const SECTIONS: HomeSection[] = [
  { type: "text", title: "Why", text: "Because it is simple.\n\nAnd it is yours.", css: "color: red;", darkCss: "color: white;" },
  { type: "images", title: "Screens", images: [{ url: "https://cdn.example.com/one.png", alt: "The first screen", caption: "One" }, { url: "https://cdn.example.com/two.png", alt: "The second screen" }] },
  { type: "video", title: "Tour", video: { url: "https://cdn.example.com/tour.mp4", poster: "https://cdn.example.com/tour.jpg" } },
  { type: "links", links: [{ label: "Guide", route: 3, style: "primary", open: "direct" }, { label: "Site", url: "https://example.com", style: "secondary", open: "newTab" }] },
  {
    type: "cards",
    title: "Where to go",
    cards: [
      { title: "Start", description: "The first steps.", icon: "FiPlay", image: "https://cdn.example.com/start.png", alt: "A terminal", route: 1, open: "direct" },
      { title: "Source", image: "https://cdn.example.com/source.png", url: "https://github.com/me/project", open: "newTab" },
      { title: "Plain", description: "Nothing to open.", open: "direct" },
    ],
  },
];

const ROUTE: ContentTypeRouteConfig = { id: 100, title: { en: "Cover" } };
const FRAME = { language: "pt", fullscreenExpandLabel: "Fullscreen", fullscreenCloseLabel: "Close" } as const;

function show(document: Partial<HomeDocument>, props: Partial<Parameters<typeof HomeContainer>[0]> = {}) {
  return render(<HomeContainer {...FRAME} document={{ ...EMPTY, ...document }} config={ROUTE} {...props} />);
}

const cover = () => screen.getByTestId("home-container");
const sections = () => screen.getAllByTestId("home-section");
const section = (type: string) => sections().find((candidate) => candidate.dataset.type === type) as HTMLElement;

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => undefined, removeEventListener: () => undefined }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("shows the sections under the introduction, in the order they are written", () => {
  show({ sections: SECTIONS });

  expect(sections().map((part) => part.dataset.type)).toEqual(["text", "images", "video", "links", "cards"]);
  expect(screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent)).toEqual(["Why", "Screens", "Tour", "Where to go"]);
});

it("shows no section when the cover has none", () => {
  show({});

  expect(screen.queryByTestId("home-section")).toBeNull();
});

it("writes a text as one paragraph per line that is not empty", () => {
  show({ sections: SECTIONS });

  expect(within(section("text")).getAllByText(/./, { selector: "p" }).map((paragraph) => paragraph.textContent)).toEqual(["Because it is simple.", "And it is yours."]);
});

it("applies the CSS of a section for the mode in use", () => {
  show({ sections: SECTIONS }, { isDarkMode: true });
  expect(section("text").style.color).toBe("white");
  cleanup();

  show({ sections: SECTIONS }, { isDarkMode: false });
  expect(section("text").style.color).toBe("red");
});

it("shows each image with what it shows and its caption, loaded only when it is near the screen", () => {
  show({ sections: SECTIONS });
  const images = within(section("images")).getAllByRole("img") as HTMLImageElement[];

  expect(images.map((image) => [image.getAttribute("src"), image.alt])).toEqual([
    ["https://cdn.example.com/one.png", "The first screen"],
    ["https://cdn.example.com/two.png", "The second screen"],
  ]);
  expect(images.every((image) => image.getAttribute("loading") === "lazy")).toBe(true);
  expect(within(section("images")).getAllByRole("figure")[0].textContent).toBe("One");
});

it("plays the video of a section, named by the section when the video has no name", () => {
  show({ sections: SECTIONS });
  const video = within(section("video")).getByTestId("home-section-video") as HTMLVideoElement;

  expect(video.getAttribute("src")).toBe("https://cdn.example.com/tour.mp4");
  expect(video.getAttribute("poster")).toBe("https://cdn.example.com/tour.jpg");
  expect(video.getAttribute("aria-label")).toBe("Tour");
});

it("opens the links of a section as the calls to action do", () => {
  show({ sections: SECTIONS });
  const [page, address] = within(section("links")).getAllByRole("link") as HTMLAnchorElement[];

  expect(Object.fromEntries(new URL(page.href).searchParams)).toEqual({ version: "0.0.5", theme: "aurora-dark", id: "3", menu: "pt" });
  expect(page.target).toBe("");
  expect(address.href).toBe("https://example.com/");
  expect(address.target).toBe("_blank");
  expect(address.rel).toBe("noopener noreferrer");
});

it("makes a card that goes somewhere a link, and leaves the others as they are", () => {
  show({ sections: SECTIONS });
  const cards = within(section("cards")).getAllByTestId("home-card");
  const [page, address] = within(section("cards")).getAllByRole("link") as HTMLAnchorElement[];

  expect(cards.map((card) => within(card).getByRole("heading", { level: 3 }).textContent)).toEqual(["Start", "Source", "Plain"]);
  expect(new URL(page.href).searchParams.get("id")).toBe("1");
  expect(address.href).toBe("https://github.com/me/project");
  expect(address.target).toBe("_blank");
  expect(within(cards[2]).queryByRole("link")).toBeNull();
  expect(cards[0].textContent).toContain("The first steps.");
});

it("describes the image of a card, and treats one without a description as decoration", () => {
  show({ sections: SECTIONS });
  const cards = within(section("cards")).getAllByTestId("home-card");

  expect((within(cards[0]).getByRole("img") as HTMLImageElement).alt).toBe("A terminal");
  expect(cards[1].querySelector("img")?.getAttribute("alt")).toBe("");
  expect(cards[2].querySelector("img")).toBeNull();
});

it("shows an image beside the introduction on a cover without a video", () => {
  show({ image: { url: "https://cdn.example.com/hero.png", alt: "The site on a phone", caption: "On a phone" } });
  const image = screen.getByTestId("home-image") as HTMLImageElement;

  expect(image.getAttribute("src")).toBe("https://cdn.example.com/hero.png");
  expect(image.alt).toBe("The site on a phone");
  expect(cover().textContent).toContain("On a phone");
  expect(cover().dataset.hasMedia).toBe("true");
  expect(cover().dataset.hasVideo).toBe("false");
});

it("shows the video, not the image, on a cover with both", () => {
  show({ image: { url: "https://cdn.example.com/hero.png", alt: "The site" }, video: { url: "https://cdn.example.com/intro.mp4" } });

  expect(screen.getByTestId("home-video")).toBeTruthy();
  expect(screen.queryByTestId("home-image")).toBeNull();
});

it("is laid out as its configuration says", () => {
  show({ align: "center", mediaPosition: "start", fullHeight: false });

  expect(cover().dataset.align).toBe("center");
  expect(cover().dataset.mediaPosition).toBe("start");
  expect(cover().dataset.fullHeight).toBe("false");
  expect(cover().dataset.hasMedia).toBe("false");
});
