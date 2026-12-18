// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useSteadyPagedContainer } from "@/widgets/docs-shell/model/use-steady-paged-container";

let top = 0;
const scrollIntoView = vi.fn();

function Container({ position, loading = false }: Readonly<{ position: number | undefined; loading?: boolean }>) {
  const ref = useSteadyPagedContainer<HTMLDivElement>(position);
  return <div ref={ref} data-testid="container" style={{ scrollMarginTop: "80px" }}>{loading && <output aria-busy="true">Loading</output>}</div>;
}

beforeEach(() => {
  top = 0;
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(() => ({ top }) as DOMRect);
  HTMLElement.prototype.scrollIntoView = scrollIntoView;
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  scrollIntoView.mockReset();
});

it("leaves the page where it is when the container is first shown", () => {
  top = -900;
  render(<Container position={0} />);
  expect(scrollIntoView).not.toHaveBeenCalled();
});

it("brings the start of the container back when its page changes while that start is above the screen", () => {
  top = 300;
  const view = render(<Container position={0} />);
  top = -900;
  view.rerender(<Container position={1} />);
  expect(scrollIntoView).toHaveBeenCalledTimes(1);
  expect(scrollIntoView).toHaveBeenCalledWith({ block: "start", behavior: "instant" });
  expect(scrollIntoView.mock.contexts[0]).toBe(screen.getByTestId("container"));
});

it("counts a start hidden under the header of the site as above the screen", () => {
  const view = render(<Container position={0} />);
  top = 40;
  view.rerender(<Container position={1} />);
  expect(scrollIntoView).toHaveBeenCalledTimes(1);
});

it("does not move the page when the start of the container is on screen", () => {
  const view = render(<Container position={0} />);
  top = 240;
  view.rerender(<Container position={1} />);
  top = 80;
  view.rerender(<Container position={2} />);
  expect(scrollIntoView).not.toHaveBeenCalled();
});

it("does nothing for a container without pages, or when the same page is drawn again", () => {
  top = -900;
  const view = render(<Container position={undefined} />);
  view.rerender(<Container position={undefined} />);
  view.rerender(<Container position={3} />);
  view.rerender(<Container position={3} />);
  expect(scrollIntoView).not.toHaveBeenCalled();
});

it("holds the height of the container while its new page loads, and lets go once it is drawn", async () => {
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(640);
  top = 300;
  const view = render(<Container position={0} />);
  view.rerender(<Container position={1} loading />);
  const container = screen.getByTestId("container");
  expect(container.style.minHeight).toBe("640px");
  view.rerender(<Container position={1} />);
  await waitFor(() => expect(container.style.minHeight).toBe(""));
});

it("holds no height for a page that is drawn at once", () => {
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(640);
  const view = render(<Container position={0} />);
  view.rerender(<Container position={1} />);
  expect(screen.getByTestId("container").style.minHeight).toBe("");
});
