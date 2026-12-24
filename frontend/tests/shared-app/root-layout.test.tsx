// @vitest-environment jsdom
import { prerender } from "react-dom/static";
import { describe, expect, it, vi } from "vitest";
import RootLayout from "@/app/layout";

vi.mock("@/processes/site-metadata", () => ({ loadSiteMetadata: vi.fn() }));

/** More than what a boundary may say before React puts it apart, to be shown by a script. */
const LONG_TEXT = "Read here. ".repeat(4_000);

describe("the layout every page is in", () => {
  it("has all that a page says in its place, for who reads it without a script", async () => {
    const { prelude } = await prerender(<RootLayout><main><h1>Title</h1><p>{LONG_TEXT}</p></main></RootLayout>);
    const { body } = new DOMParser().parseFromString(await new Response(prelude).text(), "text/html");
    expect(body.querySelector("main")?.textContent).toBe(`Title${LONG_TEXT}`);
    expect(body.querySelector("main")?.closest("[hidden]")).toBeNull();
    expect(body.querySelector("template")).toBeNull();
  });
});
