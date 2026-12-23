// @vitest-environment jsdom
import { act } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAskedLanguage } from "@/page-slices/create-docs/model/use-asked-language";
import { useIsHydrated } from "@/shared/lib/use-is-hydrated";

const address = vi.hoisted(() => ({ query: "" }));

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(address.query) }));

function Spoken() {
  return <p>{useAskedLanguage() ?? "none"}</p>;
}

function Stage() {
  return <p>{useIsHydrated() ? "interactive" : "server"}</p>;
}

let root: Root | null = null;

/** Takes over a page the server drew, and says what the browser had to draw again because it did not match. */
async function takeOver(html: string, page: React.ReactNode): Promise<{ container: HTMLElement; redrawn: unknown[] }> {
  const container = document.createElement("div");
  container.innerHTML = html;
  document.body.append(container);
  const redrawn: unknown[] = [];
  await act(async () => {
    root = hydrateRoot(container, page, { onRecoverableError: reason => redrawn.push(reason) });
  });
  return { container, redrawn };
}

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
});

afterEach(() => {
  act(() => root?.unmount());
  root = null;
  document.body.replaceChildren();
  address.query = "";
  vi.unstubAllGlobals();
});

describe("a page that is drawn before the browser has it", () => {
  it("is not interactive while the server draws it, and is once the browser took it over", async () => {
    const html = renderToString(<Stage />);
    expect(html).toContain("server");

    const { container, redrawn } = await takeOver(html, <Stage />);

    expect(redrawn).toEqual([]);
    expect(container.textContent).toBe("interactive");
  });
});

describe("the language an address asks the studio for", () => {
  it("is read once the page is interactive, so the page the server drew with no address is taken over as it is", async () => {
    // A page built ahead of its visits is drawn with no address at all.
    const html = renderToString(<Spoken />);
    expect(html).toContain("none");

    address.query = "lang=pt";
    const { container, redrawn } = await takeOver(html, <Spoken />);

    expect(redrawn).toEqual([]);
    expect(container.textContent).toBe("pt");
  });

  it("is none when the address names no language", async () => {
    address.query = "theme=aurora-light";
    const { container } = await takeOver(renderToString(<Spoken />), <Spoken />);

    expect(container.textContent).toBe("none");
  });
});
