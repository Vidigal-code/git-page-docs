// @vitest-environment jsdom
import type { CSSProperties } from "react";
import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useDocumentThemeVars } from "@/shared/lib/use-document-theme-vars";

const onDocument = (name: string): string => document.documentElement.style.getPropertyValue(name);
const vars = (said: Record<string, string>): CSSProperties => said as CSSProperties;

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute("style");
});

describe("what a theme writes on the document", () => {
  it("goes away with it, what only it says too", () => {
    const { rerender } = renderHook(({ said }) => useDocumentThemeVars(said), { initialProps: { said: vars({ "--theme-header-height": "64px", "--primary": "#111111" }) } });
    expect(onDocument("--theme-header-height")).toBe("64px");
    rerender({ said: vars({ "--primary": "#222222" }) });
    expect([onDocument("--theme-header-height"), onDocument("--primary")]).toEqual(["", "#222222"]);
  });

  it("goes away with it in another page of the site as well", () => {
    renderHook(() => useDocumentThemeVars(vars({ "--theme-header-height": "64px", "--primary": "#111111" }))).unmount();
    expect(onDocument("--theme-header-height")).toBe("64px");
    renderHook(() => useDocumentThemeVars(vars({ "--primary": "#222222" })));
    expect([onDocument("--theme-header-height"), onDocument("--primary")]).toEqual(["", "#222222"]);
  });

  it("stays while the next theme is still being read, and nothing of others is touched", () => {
    document.documentElement.style.setProperty("--of-the-browser", "1");
    const { rerender } = renderHook(({ said }) => useDocumentThemeVars(said), { initialProps: { said: vars({ "--primary": "#111111", "--theme-header-height": "64px" }) as CSSProperties | undefined } });
    rerender({ said: undefined });
    rerender({ said: {} });
    expect([onDocument("--primary"), onDocument("--theme-header-height")]).toEqual(["#111111", "64px"]);
    rerender({ said: vars({ "--primary": "#222222" }) });
    expect(onDocument("--of-the-browser")).toBe("1");
  });
});
