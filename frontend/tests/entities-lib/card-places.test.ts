import { describe, expect, it } from "vitest";
import { loadDownloadsDocument } from "@/entities/docs/lib/downloads/load-downloads-document";
import { loadLinksDocument } from "@/entities/docs/lib/links/load-links-document";

const reader = (files: Record<string, string>) => async (path: string) => files[path] ?? null;
const link = (title: string) => ({ title, url: `https://example.test/${title}` });
const linksOf = (items: unknown[]) => loadLinksDocument("docs/en/links.json", reader({ "docs/en/links.json": JSON.stringify({ items }) }));
const downloadsOf = (items: unknown[]) =>
  loadDownloadsDocument("docs/en/downloads.json", reader({ "docs/en/downloads.json": JSON.stringify({ items }) }), path => (path.startsWith("docs/en/") ? `/raw/${path}` : ""));

describe("where the cards of a list are in the file that lists them", () => {
  it("is not said while every card is where it is written", async () => {
    const links = await linksOf([link("one"), link("two")]);

    expect(links.items).toHaveLength(2);
    expect(links).not.toHaveProperty("places");
  });

  it("is said of each card once an entry of the links was left out", async () => {
    const links = await linksOf([link("one"), { title: "no address" }, "not a card", link("four")]);

    expect(links.items.map(item => item.title)).toEqual(["one", "four"]);
    expect(links.places).toEqual([0, 3]);
  });

  it("is said of each file to download, through both of the readings an entry may be left out in", async () => {
    const downloads = await downloadsOf([
      { title: "kept", file: "a.zip" },
      { title: "no file" },
      { title: "not a web address", url: "ftp://example.test/b.zip" },
      { title: "kept too", file: "c.zip" },
    ]);

    expect(downloads.items.map(item => item.title)).toEqual(["kept", "kept too"]);
    expect(downloads.places).toEqual([0, 3]);
  });

  it("is not said of files to download that are all where they are written", async () => {
    const downloads = await downloadsOf([{ title: "kept", file: "a.zip" }]);

    expect(downloads).not.toHaveProperty("places");
  });
});
