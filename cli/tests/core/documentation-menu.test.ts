import { expect, it } from "vitest";
import { ROUTE_LIST_KEY, type ContentTypeId } from "@gitpagedocs/tools/config-format";
// @ts-expect-error .mjs runtime module is type-less in this package.
import { buildVersionConfig } from "../../builders/version-config-builder.mjs";
// @ts-expect-error .mjs runtime module is type-less in this package.
import { buildConfigArtifacts } from "../../builders/config-orchestrator.mjs";

interface MenuNode {
  id: number;
  en: { title: string; "pathClick"?: string };
  pt: { title: string; "pathClick"?: string };
  es: { title: string; "pathClick"?: string };
  submenus?: MenuNode[];
}

function menuLeaves(nodes: MenuNode[]): MenuNode[] {
  return nodes.flatMap((node) => node.submenus ? menuLeaves(node.submenus) : [node]);
}

it("lets readers reach configuration through a section inside another section", () => {
  const config = buildVersionConfig("0.0.10", { githubOwner: "acme", githubRepo: "docs" });
  const menu = config.menusHeaderMd as MenuNode[];
  expect(menu.slice(0, 2).map((item) => item.id)).toEqual([1, 2]);
  const guides = menu.find((item) => item.en.title === "Guides");
  expect(guides?.en.pathClick).toBe("gitpagedocs/docs/versions/0.0.10/en/md/guides.md");
  const configuration = guides?.submenus?.find((item) => item.en.title === "Configure your site");
  expect(configuration?.en.pathClick).toBe("gitpagedocs/docs/versions/0.0.10/en/md/configure-your-site.md");
  const reference = configuration?.submenus?.find((item) => item.id === 13);
  expect(reference?.en.pathClick).toBe("gitpagedocs/docs/versions/0.0.10/en/md/configuration.md");
  expect(reference?.pt.pathClick).toBe("gitpagedocs/docs/versions/0.0.10/pt/md/configuration.md");
  expect(reference?.es.pathClick).toBe("gitpagedocs/docs/versions/0.0.10/es/md/configuration.md");
});

it("gives every parent menu a localized Markdown route while preserving its children", () => {
  const config = buildVersionConfig("0.0.11", { githubOwner: "acme", githubRepo: "docs" });
  const parents = (nodes: MenuNode[]): MenuNode[] => nodes.flatMap((node) =>
    node.submenus ? [node, ...parents(node.submenus)] : []);
  const groups = parents(config.menusHeaderMd as MenuNode[]);
  expect(groups.map((node) => node.id)).toEqual([1000, 1001, 1002, 1003, 1100, 1101, 1102, 1200]);
  for (const group of groups) {
    expect(group.submenus?.length).toBeGreaterThan(0);
    for (const language of ["en", "pt", "es"] as const) {
      const destination = group[language].pathClick;
      expect(destination).toMatch(new RegExp(`/0\\.0\\.11/${language}/.+\\.md$`));
      expect(config.routesMd.some((route: { path: Record<string, string> }) => route.path[language] === destination)).toBe(true);
    }
  }
});

it("ships practical recipes, migration, troubleshooting and contributing guides in every language", () => {
  const artifacts = buildConfigArtifacts({ githubOwner: "acme", githubRepo: "docs" }) as {
    versionConfigs: Record<string, { routesMd: { id: number; path: Record<string, string> }[] }>;
    docs: Record<string, Record<string, string>>;
  };
  const [version, config] = Object.entries(artifacts.versionConfigs)[0];
  const guides = [
    { id: 25, file: "configuration-recipes", key: "configurationRecipes", required: "menusHeaderMd" },
    { id: 26, file: "migration", key: "migration", required: "0.0.1" },
    { id: 27, file: "troubleshooting", key: "troubleshooting", required: "CORS" },
    { id: 28, file: "contributing", key: "contributing", required: "pnpm run smoke:all" },
  ];
  for (const language of ["en", "pt", "es"]) {
    for (const guide of guides) {
      const route = config.routesMd.find((candidate) => candidate.id === guide.id);
      expect(route?.path[language]).toBe(`gitpagedocs/docs/versions/${version}/${language}/md/${guide.file}.md`);
      expect(artifacts.docs[language][guide.key]).toContain(guide.required);
    }
  }
});

it("preserves each Markdown destination once when organizing nested categories", () => {
  const config = buildVersionConfig("0.0.10", { githubOwner: "acme", githubRepo: "docs" });
  const leaves = menuLeaves(config.menusHeaderMd as MenuNode[]);
  expect(leaves.map((item) => item.id).sort((left, right) => left - right)).toEqual([
    1, 2, 3, 4, 5, 6, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 24, 25, 26, 27, 28, 30, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 56, 57,
  ]);
  for (const language of ["en", "pt", "es"] as const) {
    const paths = leaves.map((item) => item[language].pathClick);
    expect(new Set(paths).size).toBe(36);
    expect(paths.every((value) => ["page:39", "page:50"].includes(value ?? "") || (value?.includes(`/${language}/`) && value.endsWith(".md")))).toBe(true);
  }
});

it("preserves correct Portuguese and Spanish accents in public language bundles and docs", () => {
  const artifacts = buildConfigArtifacts();
  expect(artifacts.languageBundles.pt.langmenu.pt).toBe("Português");
  expect(artifacts.languageBundles.pt.langmenu.en).toBe("Inglês");
  expect(artifacts.docs.pt.configuration).toMatch(/^# Configuração/);
  expect(artifacts.docs.es.configuration).toMatch(/^# Configuración/);
});

it("generates one ordered page containing repeated Markdown, HTML, video, audio and PDF blocks", () => {
  const config = buildVersionConfig("0.0.11", { githubOwner: "acme", githubRepo: "docs" });
  const page = config.pages.find((item: { id: number }) => item.id === 39);
  expect(page.blocks.map((block: { type: string }) => block.type)).toEqual([
    "md", "md", "md", "html", "html", "video", "video", "audio", "audio", "pdf", "pdf", "pdf",
  ]);
  expect(new Set(page.blocks.map((block: { id: string }) => block.id)).size).toBe(12);
  for (const block of page.blocks as { type: string; routeId: number }[]) {
    expect(config[ROUTE_LIST_KEY[block.type as ContentTypeId]].some((route: { id: number }) => route.id === block.routeId)).toBe(true);
  }
});
