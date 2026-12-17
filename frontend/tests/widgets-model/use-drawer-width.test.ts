// @vitest-environment jsdom
import type React from "react";
import { act, cleanup, fireEvent, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useDrawerWidth } from "@/widgets/ai-chat-drawer/model/use-drawer-width";

afterEach(cleanup);

const keyDown = (key: string) => ({ key, preventDefault: vi.fn() }) as unknown as React.KeyboardEvent;
const mouseDown = (clientX: number) => ({ clientX, preventDefault: vi.fn() }) as unknown as React.MouseEvent;

it("follows the pointer until the button is released, within the limits", () => {
  const { result } = renderHook(() => useDrawerWidth());
  expect(result.current.width).toBe(400);

  act(() => result.current.startDragging(mouseDown(1000)));
  expect(result.current.isDragging).toBe(true);
  fireEvent.mouseMove(document, { clientX: 900 });
  expect(result.current.width).toBe(500);
  fireEvent.mouseMove(document, { clientX: 0 });
  expect(result.current.width).toBe(800);

  fireEvent.mouseUp(document);
  expect(result.current.isDragging).toBe(false);
  fireEvent.mouseMove(document, { clientX: 950 });
  expect(result.current.width).toBe(800);
});

it("changes with the arrow keys and leaves the other keys alone", () => {
  const { result } = renderHook(() => useDrawerWidth());
  act(() => result.current.resizeWithKeys(keyDown("ArrowLeft")));
  expect(result.current.width).toBe(424);
  act(() => result.current.resizeWithKeys(keyDown("ArrowRight")));
  expect(result.current.width).toBe(400);
  const tab = keyDown("Tab");
  act(() => result.current.resizeWithKeys(tab));
  expect(result.current.width).toBe(400);
  expect(tab.preventDefault).not.toHaveBeenCalled();
});
