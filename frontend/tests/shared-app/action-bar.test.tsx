// @vitest-environment jsdom
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ActionBar, ActionButton, ActionLink } from "@/shared/ui/action-bar";

afterEach(cleanup);

describe("action bar", () => {
  it("names an icon button for the tooltip and for screen readers, and hands its element over", () => {
    const onClick = vi.fn();
    const ref = createRef<HTMLButtonElement>();
    render(<ActionBar><ActionButton ref={ref} label="Copy" onClick={onClick}>icon</ActionButton></ActionBar>);

    const button = screen.getByRole("button", { name: "Copy" });
    expect(button.getAttribute("title")).toBe("Copy");
    expect(button.getAttribute("type")).toBe("button");
    expect(ref.current).toBe(button);
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("draws a link and a button with the same style, so they have the same size", () => {
    render(<ActionBar><ActionLink label="Open" href="/x">icon</ActionLink><ActionButton label="Copy">icon</ActionButton></ActionBar>);

    const link = screen.getByRole("link", { name: "Open" });
    expect(link.getAttribute("title")).toBe("Open");
    expect(link.className).toBe(screen.getByRole("button", { name: "Copy" }).className);
  });
});
