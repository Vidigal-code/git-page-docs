#!/usr/bin/env node
/**
 * Phase 9 self-test: documentation automation. Verifies the marker patcher's
 * idempotency and manual-content preservation, the DocUpdater over a real temp
 * directory, and deterministic section generators.
 */
import os from "node:os";
import path from "node:path";
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { patchManagedRegion, START_MARKER, END_MARKER } from "../src/documentation/marker-patcher";
import { DocUpdater } from "../src/documentation/doc-updater";
import { ROUTE_LIST_KEY, type ContentTypeId } from "../src/config-format";
import { providersSection, cliCommandsSection, CLI_COMMANDS } from "../src/documentation/sections";
import { FileService } from "../src/filesystem/file-service";
import packageJson from "../package.json";

const PACKAGE_VERSION = packageJson.version;
let failures = 0;
function check(label: string, cond: boolean, detail = ""): void {
  if (cond) console.log(`  ok   ${label}`);
  else {
    failures += 1;
    console.error(`  FAIL ${label}${detail ? ` — ${detail}` : ""}`);
  }
}

function readGeneratedVersionConfig(): Record<string, unknown> {
  return JSON.parse(readFileSync(`tools/gitpagedocs/docs/versions/${PACKAGE_VERSION}/config.json`, "utf8")) as Record<string, unknown>;
}

function asArray(value: unknown): Array<Record<string, unknown>> {
  return Array.isArray(value) ? value as Array<Record<string, unknown>> : [];
}

function menuItems(value: unknown): Array<Record<string, unknown>> {
  return asArray(value).flatMap((item) => [item, ...menuItems(item.submenus)]);
}

/**
 * Route ids across every route type. An id is unique within its type; routes of
 * different types may share one, and the viewer composes them into one page.
 */
function routeIds(config: Record<string, unknown>, routeKeys: string[]): Set<number> {
  const ids = new Set<number>();
  for (const key of routeKeys) {
    const idsOfType = new Set<number>();
    for (const route of asArray(config[key])) {
      const id = Number(route.id);
      check(`generated config route id is valid for ${key}`, Number.isFinite(id), String(route.id));
      check(`generated config route id ${id} is unique`, !idsOfType.has(id), key);
      idsOfType.add(id);
      ids.add(id);
    }
  }
  return ids;
}

function assertComposedPages(config: Record<string, unknown>, ids: Set<number>): void {
  const blockTypes = new Set(["md", "html", "video", "audio", "pdf"]);
  for (const page of asArray(config.pages)) {
    const pageId = Number(page.id);
    check("composed page has an integer ID", Number.isInteger(pageId));
    check("composed page does not collide with another destination", !ids.has(pageId), String(pageId));
    ids.add(pageId);
    const blockIds = new Set<string>();
    for (const block of asArray(page.blocks)) {
      const blockId = typeof block.id === "string" ? block.id : "";
      const blockType = typeof block.type === "string" ? block.type : "";
      check("composed block has a unique nonempty ID", blockId.trim().length > 0 && !blockIds.has(blockId), blockId);
      blockIds.add(blockId);
      check("composed block type is supported", blockTypes.has(blockType), blockType);
      const routes = asArray(config[ROUTE_LIST_KEY[blockType as ContentTypeId]]);
      check("composed block points to a route of its type", routes.some((route) => route.id === block.routeId), blockId);
    }
  }
}

function assertGeneratedMenuContract(): void {
  const config = readGeneratedVersionConfig();
  const routeKeys = ["routesMd", "routesSourceViewer", "routesHtml", "routesVideo", "routesAudio", "routesPdf", "routesMmd"];
  const menuKeys = ["menusHeaderMd", "menusHeaderSourceViewer", "menusHeaderHtml", "menusHeaderVideo", "menusHeaderAudio", "menusHeaderPdf", "menusHeaderMmd"];
  const ids = routeIds(config, routeKeys);
  assertComposedPages(config, ids);

  check("generated config includes source viewer routes", asArray(config.routesSourceViewer).length > 0);
  check("generated config includes HTML routes", asArray(config.routesHtml).length > 0);
  check("generated config includes video routes", asArray(config.routesVideo).length > 0);
  check("generated config includes audio routes", asArray(config.routesAudio).length > 0);
  check("generated config includes PDF routes", asArray(config.routesPdf).length > 0);
  check("generated config includes source viewer menu", asArray(config.menusHeaderSourceViewer).length > 0);
  check("generated config includes HTML menu", asArray(config.menusHeaderHtml).length > 0);
  check("generated config includes video menu", asArray(config.menusHeaderVideo).length > 0);
  check("generated config includes audio menu", asArray(config.menusHeaderAudio).length > 0);
  check("generated config includes PDF menu", asArray(config.menusHeaderPdf).length > 0);

  for (const key of menuKeys) {
    for (const item of menuItems(config[key])) {
      for (const lang of ["pt", "en", "es"]) {
        const localized = item[lang] as { pathClick?: string } | undefined;
        const pathClick = localized?.pathClick;
        if (pathClick && !pathClick.startsWith("page:") && (key === "menusHeaderMd" || key === "menusHeaderHtml")) {
          const routeKey = key.replace("menusHeader", "routes");
          const routeExists = asArray(config[routeKey]).some((route) => {
            const paths = route.path as Record<string, unknown> | undefined;
            // A route that frames a page of another address is opened by that address.
            const address = route.url as Record<string, string> | undefined;
            const framed = address ? `url:${address.en ?? Object.values(address)[0]}` : undefined;
            return paths?.[lang] === pathClick || framed === pathClick;
          });
          check(`generated ${key} ${lang} points to a localized route`, routeExists, pathClick);
        }
        if (!pathClick?.startsWith("page:")) continue;
        const id = Number(pathClick.slice("page:".length));
        check(`generated ${key} ${lang} points to an existing route`, ids.has(id), pathClick);
      }
    }
  }
}

async function main(): Promise<void> {
  console.log("[smoke:docs] marker patcher");
  const manual = "# My Project\n\nManual intro that must be preserved.\n";
  const first = patchManagedRegion(manual, "GENERATED-A");
  check("appends managed block when no markers", !first.replaced);
  check("keeps manual content", first.content.startsWith("# My Project"));
  check("contains markers", first.content.includes(START_MARKER) && first.content.includes(END_MARKER));

  const second = patchManagedRegion(first.content, "GENERATED-A");
  check("idempotent: re-run identical content", second.content === first.content, "content drifted");
  check("re-run reports replaced", second.replaced);

  const third = patchManagedRegion(first.content, "GENERATED-B");
  check("replaces region with new content", third.content.includes("GENERATED-B") && !third.content.includes("GENERATED-A"));
  check("still preserves manual intro after replace", third.content.startsWith("# My Project"));

  const footer = "Manual intro.\n\n" + START_MARKER + "\nold\n" + END_MARKER + "\n\nManual footer.\n";
  const patchedFooter = patchManagedRegion(footer, "new");
  check("preserves content after end marker", patchedFooter.content.includes("Manual footer."));

  console.log("[smoke:docs] DocUpdater over temp dir");
  const dir = mkdtempSync(path.join(os.tmpdir(), "gpd-docs-"));
  try {
    writeFileSync(path.join(dir, "README.md"), "# Temp\n\nHand-written.\n", "utf8");
    const updater = new DocUpdater(new FileService(dir));
    const generated = `${providersSection()}\n\n${cliCommandsSection(CLI_COMMANDS)}`;

    const r1 = await updater.updateManagedFile("README.md", generated);
    check("first update changes the file", r1.changed);
    const after1 = readFileSync(path.join(dir, "README.md"), "utf8");
    check("manual content preserved in file", after1.includes("Hand-written."));
    check("providers table injected", after1.includes("Supported AI providers"));

    const r2 = await updater.updateManagedFile("README.md", generated);
    check("second identical update is a no-op (changed=false)", r2.changed === false);
    const after2 = readFileSync(path.join(dir, "README.md"), "utf8");
    check("file byte-identical after idempotent re-run", after1 === after2);

    // updateManagedFile on a missing file creates it.
    const r3 = await updater.updateManagedFile("CHANGELOG.md", "## Changes");
    check("creates a missing managed file", r3.changed && !r3.replaced);
    check("created file exists", readFileSync(path.join(dir, "CHANGELOG.md"), "utf8").includes("## Changes"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }

  console.log("[smoke:docs] deterministic sections");
  check("providersSection lists 14 providers", (providersSection().match(/\| `/g) ?? []).length >= 14);
  check("providersSection deterministic", providersSection() === providersSection());
  check("cliCommandsSection lists commands", cliCommandsSection(CLI_COMMANDS).includes("- `gitpagedocs doctor`"));

  console.log("[smoke:docs] generated menu contract");
  assertGeneratedMenuContract();

  if (failures > 0) {
    console.error(`\n[smoke:docs] FAILED with ${failures} failure(s).`);
    process.exit(1);
  }
  console.log("\n[smoke:docs] OK - documentation automation verified.");
}

main().catch((err) => {
  console.error("[smoke:docs] crashed:", err);
  process.exit(1);
});
