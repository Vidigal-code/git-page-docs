// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { ContentContainerWrapper } from "@/widgets/docs-shell/ui/content-type-containers/content-container-wrapper";
import { VideoContainer } from "@/widgets/docs-shell/ui/content-type-containers/video-container";
import type { ContainerBackToTopSlot, ContainerPaginationSlot } from "@/widgets/docs-shell/ui/content-type-containers/container-wrapper-props";

afterEach(() => {
  cleanup();
  Reflect.deleteProperty(document, "fullscreenElement");
});

const BACK_TO_TOP = { name: "Back to top" };
const PAGES = { name: "Pages" };
const pagination: ContainerPaginationSlot = { position: 0, content: <nav aria-label="Pages"><button>Next page</button></nav> };
const backToTop: ContainerBackToTopSlot = { alignment: "right", content: <button>Back to top</button> };
const frameLabels = { fullscreenEnabled: true, fullscreenExpandLabel: "Expand", fullscreenCloseLabel: "Close" };

function containerEnd(): HTMLElement {
  return screen.getByTestId("container-end");
}

/** The browser gives the panel the whole screen, or takes it back. */
function setFullscreenElement(element: Element | null): void {
  Object.defineProperty(document, "fullscreenElement", { configurable: true, get: () => element });
  act(() => { document.dispatchEvent(new Event("fullscreenchange")); });
}

it("ends a container with its pagination and, after it, the way back to the top", () => {
  render(<ContentContainerWrapper {...frameLabels} pagination={pagination} backToTop={{ ...backToTop, alignment: "center" }}><p>Lesson</p></ContentContainerWrapper>);
  const end = containerEnd();
  expect(end.dataset.alignment).toBe("center");
  expect([...end.children]).toEqual([within(end).getByRole("navigation", PAGES), within(end).getByRole("button", BACK_TO_TOP)]);
  expect(screen.getByText("Lesson").compareDocumentPosition(end) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

it("ends a container exactly as before when it offers no way back to the top", () => {
  render(<ContentContainerWrapper {...frameLabels} pagination={pagination}><p>Lesson</p></ContentContainerWrapper>);
  expect(screen.queryByTestId("container-end")).toBeNull();
  expect(screen.getByRole("navigation", PAGES).parentElement?.dataset.paginated).toBe("");
});

it("keeps the way back to the top out of the fullscreen dialog, where the page does not scroll", () => {
  render(<ContentContainerWrapper {...frameLabels} pagination={pagination} backToTop={backToTop}><p>Lesson</p></ContentContainerWrapper>);
  fireEvent.click(screen.getByRole("button", { name: "Expand" }));
  const dialog = screen.getByRole("dialog");
  expect(within(dialog).getByRole("navigation", PAGES)).toBeTruthy();
  expect(within(dialog).queryByRole("button", BACK_TO_TOP)).toBeNull();
  expect(screen.getAllByRole("button", BACK_TO_TOP)).toHaveLength(1);
});

it("ends a container that expands in place with the same row, also while it is expanded inside the page", () => {
  render(<VideoContainer videoType="mp4" pathVideo="/lesson.mp4" language="en" {...frameLabels} pagination={pagination} backToTop={backToTop} />);
  const row = (): Element[] => [...containerEnd().children];
  expect(row()).toEqual([screen.getByRole("navigation", PAGES), screen.getByRole("button", BACK_TO_TOP)]);
  fireEvent.click(screen.getByRole("button", { name: "Expand" }));
  expect(screen.getByRole("button", { name: "Close" }).getAttribute("aria-expanded")).toBe("true");
  expect(row()).toEqual([screen.getByRole("navigation", PAGES), screen.getByRole("button", BACK_TO_TOP)]);
});

it("takes the way back to the top away while the browser shows the container on the whole screen, and leaves its pagination as it is", async () => {
  render(<VideoContainer videoType="mp4" pathVideo="/lesson.mp4" language="en" {...frameLabels} pagination={pagination} backToTop={backToTop} />);
  const pages = screen.getByRole("navigation", PAGES);
  const expand = screen.getByRole("button", { name: "Expand" });
  const panel = document.getElementById(expand.getAttribute("aria-controls") ?? "");
  if (!panel) throw new Error("Expected the region the button expands");
  panel.requestFullscreen = vi.fn().mockResolvedValue(undefined);
  fireEvent.click(expand);
  await vi.waitFor(() => expect(panel.requestFullscreen).toHaveBeenCalledOnce());

  // The same controls stay in the page: drawing them again would lose the place of a reader who is using them.
  setFullscreenElement(panel);
  expect(within(panel).getByRole("navigation", PAGES)).toBe(pages);
  expect(screen.queryByRole("button", BACK_TO_TOP)).toBeNull();

  setFullscreenElement(null);
  expect(screen.getByRole("navigation", PAGES)).toBe(pages);
  expect(within(containerEnd()).getByRole("button", BACK_TO_TOP)).toBeTruthy();
});
