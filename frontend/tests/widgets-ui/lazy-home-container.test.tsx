// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_HOME_MOTION, type ContentTypeRouteConfig, type HomeDocument } from "@/entities/docs";
import { LazyHomeContainer } from "@/widgets/docs-shell/ui/content-type-containers/lazy-home-container";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams("version=0.0.5&id=100"),
}));

const COVER: HomeDocument = { title: "My project", motion: DEFAULT_HOME_MOTION, align: "auto", mediaPosition: "end", fullHeight: true, actions: [], features: [], sections: [], issues: [] };
const ROUTE: ContentTypeRouteConfig = { id: 100, title: { en: "Cover of the route" } };
const FRAME = { language: "en", fullscreenExpandLabel: "Fullscreen", fullscreenCloseLabel: "Close" } as const;
/** The cover is read and prepared the first time it is asked for, which takes a while under test. */
const ARRIVAL_TIMEOUT_MS = 30_000;

afterEach(cleanup);

describe("a cover, which arrives the first time one is shown", () => {
  it("keeps its place while it arrives: the screen for a cover that fills it, nothing for one as tall as what it shows", { timeout: 2 * ARRIVAL_TIMEOUT_MS }, async () => {
    render(
      <>
        <LazyHomeContainer {...FRAME} document={COVER} config={ROUTE} />
        <LazyHomeContainer {...FRAME} document={{ ...COVER, title: "A short cover", fullHeight: false }} config={ROUTE} />
        <LazyHomeContainer {...FRAME} document={undefined} config={ROUTE} />
      </>,
    );

    const places = screen.getAllByTestId("home-loading");
    expect(places.map((place) => place.dataset.fullHeight)).toEqual(["true", "false", "true"]);
    expect(places.every((place) => place.getAttribute("aria-hidden") === "true")).toBe(true);
    expect(screen.queryByTestId("home-title")).toBeNull();

    await screen.findByText("My project", undefined, { timeout: ARRIVAL_TIMEOUT_MS });
    expect(screen.getAllByTestId("home-title").map((title) => title.textContent)).toEqual(["My project", "A short cover", "Cover of the route"]);
    expect(screen.queryByTestId("home-loading")).toBeNull();
  });

  it("is shown at once after the first", () => {
    render(<LazyHomeContainer {...FRAME} document={COVER} config={ROUTE} />);

    expect(screen.getByTestId("home-title").textContent).toBe("My project");
    expect(screen.queryByTestId("home-loading")).toBeNull();
  });
});
