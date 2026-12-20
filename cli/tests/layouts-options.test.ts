import { describe, it, expect } from "vitest";
import { buildRootConfig } from "../builders/root-config-builder.mjs";
import { DEFAULT_LAYOUTS_DIR } from "../contracts/layouts-paths.mjs";

function siteOf(options: Parameters<typeof buildRootConfig>[0]) {
  return buildRootConfig(options).site;
}

describe("buildRootConfig layout references", () => {
  it("points at the official layouts when local layouts are off", () => {
    const site = siteOf({ useLocalLayoutConfig: false });
    expect(site.layoutsConfigPathOfficial).toBe(true);
    expect(site.layoutsConfigPath).toBe("");
    expect(site.layoutsConfigPathTemplates).toBe("");
  });

  it("references the repository layouts folder when local layouts are on", () => {
    const site = siteOf({
      useLocalLayoutConfig: true,
      githubOwner: "acme",
      githubRepo: "docs",
      layoutsDir: "gitpagelayouts",
    });
    expect(site.layoutsConfigPathOfficial).toBe(false);
    expect(site.layoutsConfigPath).toBe(
      "https://github.com/acme/docs/blob/HEAD/gitpagelayouts/config.json",
    );
    expect(site.layoutsConfigPathTemplates).toBe(
      "https://github.com/acme/docs/blob/HEAD/gitpagelayouts/templates",
    );
  });

  it("honours a custom layouts folder in the reference", () => {
    const site = siteOf({
      useLocalLayoutConfig: true,
      githubOwner: "acme",
      githubRepo: "docs",
      layoutsDir: "meus-temas",
    });
    expect(site.layoutsConfigPath).toBe(
      "https://github.com/acme/docs/blob/HEAD/meus-temas/config.json",
    );
  });

  it("falls back to a repo-relative reference without an owner and repo", () => {
    const site = siteOf({ useLocalLayoutConfig: true, layoutsDir: "gitpagelayouts" });
    expect(site.layoutsConfigPath).toBe("gitpagelayouts/config.json");
    expect(site.layoutsConfigPathTemplates).toBe("gitpagelayouts/templates");
  });

  it("never writes the legacy folder into the generated reference", () => {
    const site = siteOf({ useLocalLayoutConfig: true, githubOwner: "acme", githubRepo: "docs" });
    expect(String(site.layoutsConfigPath)).not.toContain("gitpagedocs/layouts");
  });
});
