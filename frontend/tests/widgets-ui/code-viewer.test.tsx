// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CodeViewer } from "@/widgets/repository-source-browser/ui/code-viewer";
import { MAX_ROW_COLUMNS } from "@/widgets/repository-source-browser/model/code-rows";

afterEach(cleanup);

const rowsOf = () => screen.getAllByTestId("code-row");
const numbersOf = () => rowsOf().map((row) => row.querySelector("[data-line-number]")?.textContent ?? "");
const textOf = () => rowsOf().map((row) => row.querySelector("[data-line-text]")?.textContent ?? "");

function show(content: string, filePath = "notes.txt") {
  return render(<CodeViewer content={content} filePath={filePath} themeId={undefined} themeMode="dark" />);
}

/** Gives the scroller a size and a position, as a browser would. */
function scrollTo(scroller: HTMLElement, scrollTop: number, height: number) {
  Object.defineProperty(scroller, "clientHeight", { configurable: true, value: height });
  scroller.scrollTop = scrollTop;
  fireEvent.scroll(scroller);
}

describe("CodeViewer", () => {
  it("shows a small file whole, each line with its number", () => {
    show("first\n\nthird");
    expect(numbersOf()).toEqual(["1", "2", "3"]);
    expect(textOf()).toEqual(["first", "", "third"]);
  });

  it("draws only a first screen of a file with ten thousand lines, and leaves room for the rest", () => {
    show(Array.from({ length: 10_000 }, (_, index) => `line ${index + 1}`).join("\n"));
    expect(rowsOf().length).toBeLessThanOrEqual(80);
    expect(numbersOf()[0]).toBe("1");
    const canvas = screen.getByTestId("code-canvas");
    expect(Number.parseFloat(canvas.style.height)).toBeGreaterThan(10_000 * 10);
  });

  it("draws the rows around the place the reader scrolled to", async () => {
    show(Array.from({ length: 10_000 }, (_, index) => `line ${index + 1}`).join("\n"));
    const scroller = screen.getByTestId("code-scroll");
    const rowHeight = Number.parseFloat(screen.getByTestId("code-canvas").style.height) / 10_000;

    scrollTo(scroller, 5000 * rowHeight, 20 * rowHeight);

    await waitFor(() => expect(numbersOf()).toContain("5001"));
    expect(numbersOf()).not.toContain("1");
    expect(rowsOf().length).toBeLessThanOrEqual(100);
    expect(textOf()[numbersOf().indexOf("5001")]).toBe("line 5001");
  });

  it("continues a line of two hundred thousand characters on short rows, without a number", () => {
    const long = "ab".repeat(100_000);
    show(`var a;\n${long}`, "bundle.min.js");
    expect(numbersOf().slice(0, 4)).toEqual(["1", "2", "", ""]);
    expect(textOf()[1]).toBe(long.slice(0, MAX_ROW_COLUMNS));
    expect(Math.max(...textOf().map((text) => text.length))).toBe(MAX_ROW_COLUMNS);
    expect(document.querySelectorAll("table")).toHaveLength(0);
  });

  it("goes back to the top when another file is shown", async () => {
    const { rerender } = show(Array.from({ length: 5000 }, (_, index) => `a ${index + 1}`).join("\n"));
    const scroller = screen.getByTestId("code-scroll");
    scrollTo(scroller, 60_000, 400);
    await waitFor(() => expect(numbersOf()).not.toContain("1"));

    rerender(<CodeViewer content={"other\nfile"} filePath="other.txt" themeId={undefined} themeMode="dark" />);

    expect(textOf()).toEqual(["other", "file"]);
    expect(scroller.scrollTop).toBe(0);
  });
});
