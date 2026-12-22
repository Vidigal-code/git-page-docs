import { describe, expect, it } from "vitest";
import { resolveAiChatSettings } from "@/entities/docs";
import { loadMemoryDocsData } from "@/entities/docs/api/load-memory-docs-data";
import { resolveFrameSandbox, resolveFrameSource } from "@/widgets/docs-shell/model/framed-page";

const VERSIONS = "gitpagedocs/docs/versions/";
const LAYOUTS = { layoutsConfig: { layouts: [] }, themes: {} };

function project(site: Record<string, unknown> = {}): Record<string, string> {
  return {
    "gitpagedocs/config.json": JSON.stringify({
      site: { name: "Memory", defaultLanguage: "en", ...site },
      versionControl: { versions: [{ id: "1.0.0", path: `${VERSIONS}1.0.0/config.json` }, { id: "2.0.0", path: `${VERSIONS}2.0.0/config.json` }] },
    }),
    [`${VERSIONS}1.0.0/config.json`]: JSON.stringify({ routesMd: [{ id: 1, title: { en: "First" }, path: { en: `${VERSIONS}1.0.0/en/md/first.md` } }] }),
    [`${VERSIONS}1.0.0/en/md/first.md`]: "# First",
    [`${VERSIONS}2.0.0/config.json`]: JSON.stringify({ routesMd: [{ id: 1, title: { en: "Second" }, path: { en: `${VERSIONS}2.0.0/en/md/second.md` } }] }),
    [`${VERSIONS}2.0.0/en/md/second.md`]: "# Second",
  };
}

const load = (files: Record<string, string>) => loadMemoryDocsData({ readFile: path => files[path] ?? null, layouts: LAYOUTS });

describe("a documentation kept in the memory of the page that edits it", () => {
  it("is not the site itself: its pages are framed without the origin of the site", async () => {
    const data = await load(project());

    const source = resolveFrameSource(data!.activeRepository);
    expect(resolveFrameSandbox(source, undefined)).not.toContain("allow-same-origin");
    expect(resolveFrameSandbox(source, { href: "https://site.example/page", sameOrigin: true })).not.toContain("allow-same-origin");
  });

  it("does not choose where the chat sends the key of its reader", async () => {
    const data = await load(project({ aiChatServer: "https://elsewhere.example/chat", aiChatEraseOnLock: false }));

    expect(resolveAiChatSettings(data!.config.site, data!.activeRepository)).toEqual(resolveAiChatSettings({} as never, { source: "remote" }));
  });

  it("shows the version its settings name and offers no other: the page that edits has one address", async () => {
    const named = await load(project({ docsVersion: "2.0.0" }));
    expect(named?.activeVersionId).toBe("2.0.0");
    expect(named?.availableVersions.map(version => version.id)).toEqual(["2.0.0"]);
    expect(named?.pages[0].md?.markdownByLanguage.en).toContain("Second");

    const first = await load(project());
    expect(first?.availableVersions.map(version => version.id)).toEqual(["1.0.0"]);
  });
});
