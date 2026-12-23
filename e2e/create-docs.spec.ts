import { readFileSync, writeFileSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";

const VERSION_FOLDER = "gitpagedocs/docs/versions/0.0.60/";
const JSON_CONTEXT = `${VERSION_FOLDER}pt/jsoncontext/contextjsondocs.json`;
/** The actions a screen with no room for all of them offers in a dialog of their own. */
const MORE_ACTIONS = ["Edit by click", "Header", "Footer", "Navigation", "Menu", "Appearance", "Themes", "Settings", "Import", "Export", "Reset", "Clear all"];
const GETTING_STARTED = "Text (Markdown): Getting Started";

/** The button every bar of a container keeps, however narrow: the one that edits what the container shows. */
const contentButton = (page: Page, name: string): Locator => page.getByRole("button", { name: `Content: ${name}`, exact: true });
const done = (page: Page, text: string): Locator => page.getByRole("status").filter({ hasText: text });

async function openStudio(page: Page): Promise<void> {
  await page.goto("/create-docs/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("navigation", { name: "Documentation studio" })).toBeVisible();
  await expect(contentButton(page, GETTING_STARTED)).toBeVisible();
}

/** The button of something the bar above a container does. A bar with no room for its buttons lists them in a dialog, which is opened for it. */
async function barButton(page: Page, action: string, name: string): Promise<Locator> {
  const direct = page.getByRole("button", { name: `${action}: ${name}`, exact: true });
  const more = page.getByRole("button", { name: `Actions: ${name}`, exact: true });
  await expect(direct.or(more).first()).toBeVisible();
  if (await direct.isVisible()) return direct;
  await more.click();
  return page.getByRole("dialog", { name, exact: true }).getByRole("button", { name: action, exact: true });
}

/** Presses something the bar above a container does. */
async function onBar(page: Page, action: string, name: string): Promise<void> {
  await (await barButton(page, action, name)).click();
}

/** Opens a sheet of the editor: a tab where there is room for tabs, and a list on a small screen. */
async function openSheet(editor: Locator, name: string, isMobile: boolean): Promise<void> {
  if (isMobile) await editor.getByRole("combobox", { name: "Editing", exact: true }).selectOption({ label: name });
  else await editor.getByRole("tab", { name, exact: true }).click();
}

/** Presses an action of the bar, which a small screen keeps in a dialog. */
async function act(page: Page, name: string, isMobile: boolean): Promise<void> {
  const dock = page.getByRole("navigation", { name: "Documentation studio" });
  if (isMobile && MORE_ACTIONS.includes(name)) {
    await dock.getByRole("button", { name: "More", exact: true }).click();
    await page.getByRole("dialog", { name: "Actions", exact: true }).getByRole("button", { name, exact: true }).click();
  } else {
    await dock.getByRole("button", { name, exact: true }).click();
  }
}

async function confirm(page: Page, title: string, button: string): Promise<void> {
  const question = page.getByRole("dialog").filter({ hasText: title });
  await question.getByRole("button", { name: button, exact: true }).click();
  await expect(question).toBeHidden();
}

const overflow = (page: Page): Promise<number> => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
/** How far the pointer goes, in pixels, for a browser to take a press for the start of a drag. */
const DRAG_START = 16;

/** Where the list at the end of a ZIP starts each of its entries, how far in the entry its name is, and where the length of the name is written. */
const ZIP_ENTRY = { mark: "PK\u0001\u0002", nameLength: 28, name: 46 } as const;

/** The names of the files of a ZIP, as the list at its end says them. */
function zipNames(file: Buffer): string[] {
  const names: string[] = [];
  for (let at = file.indexOf(ZIP_ENTRY.mark, 0, "latin1"); at >= 0; at = file.indexOf(ZIP_ENTRY.mark, at + ZIP_ENTRY.name, "latin1")) {
    const start = at + ZIP_ENTRY.name;
    names.push(file.toString("utf8", start, start + file.readUInt16LE(at + ZIP_ENTRY.nameLength)));
  }
  return names;
}

/** Whether an element is at the center of the screen, give or take what its borders take. */
async function expectCentered(page: Page, element: Locator): Promise<void> {
  const box = await element.boundingBox();
  const screen = page.viewportSize();
  if (!box || !screen) throw new Error("The dialog is not on the screen.");
  expect(Math.abs(box.x + box.width / 2 - screen.width / 2)).toBeLessThanOrEqual(2);
  expect(Math.abs(box.y + box.height / 2 - screen.height / 2)).toBeLessThanOrEqual(2);
}

test("draws the official documentation and edits a container through its text, its form and its JSON", async ({ page, isMobile }) => {
  await openStudio(page);
  await expect(page.getByRole("heading", { name: "Getting Started", level: 1 }).first()).toBeVisible();
  expect(await overflow(page)).toBeLessThanOrEqual(1);

  await onBar(page, "Options", GETTING_STARTED);
  const editor = page.getByRole("dialog", { name: GETTING_STARTED, exact: true });
  // It opens on the options of the container: the form above, the JSON of that part alone below, each writing the other.
  const form = editor.getByRole("region", { name: "Form", exact: true });
  const json = editor.getByRole("textbox", { name: "JSON of this part", exact: true });
  await expect(form).toBeVisible();
  await expect(json).toBeVisible();
  await expect(json).toHaveValue(/"id": 1,/);
  await expect(json).not.toHaveValue(/routesMd|menusHeaderMd/);
  await expect(form.getByRole("spinbutton", { name: "id", exact: true })).toBeDisabled();
  await form.getByRole("textbox", { name: "title › en", exact: true }).fill("Started in the studio");
  await expect(json).toHaveValue(/"en": "Started in the studio"/);
  await json.fill((await json.inputValue()).replace("Started in the studio", "Written as JSON"));
  await expect(form.getByRole("textbox", { name: "title › en", exact: true })).toHaveValue("Written as JSON");

  // JSON that cannot be read says why, and is not saved.
  const valid = await json.inputValue();
  await json.fill(valid.slice(0, -3));
  await expect(editor.getByRole("alert")).toContainText("This JSON is not valid");
  await expect(editor.getByRole("button", { name: "Save", exact: true })).toBeDisabled();
  await json.fill(valid);

  // Its text in each language is a sheet of its own, with what it draws beside it.
  await openSheet(editor, "Content (en)", isMobile);
  await editor.getByRole("textbox", { name: "Text", exact: true }).fill("# Edited in the studio\n\nA line of its own.");
  await expect(editor.getByRole("region", { name: "Preview", exact: true }).getByRole("heading", { name: "Edited in the studio" })).toBeVisible();
  expect(await overflow(page)).toBeLessThanOrEqual(1);
  await editor.getByRole("button", { name: "Save", exact: true }).click();
  await expect(editor).toBeHidden();

  const written = page.getByRole("heading", { name: "Edited in the studio", level: 1 });
  await expect(written).toBeVisible();
  await expect(contentButton(page, "Text (Markdown): Written as JSON")).toBeVisible();

  // The button of the content opens what the container shows at once. Cancelling keeps what was saved.
  await contentButton(page, "Text (Markdown): Written as JSON").click();
  const again = page.getByRole("dialog", { name: "Text (Markdown): Written as JSON", exact: true });
  await expect(again.getByRole("textbox", { name: "Text", exact: true })).toHaveValue(/^# Edited in the studio/);
  await again.getByRole("textbox", { name: "Text", exact: true }).fill("# Thrown away");
  await again.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(again).toBeHidden();
  await expect(written).toBeVisible();

  // Undo and redo, by their buttons and by their keys.
  await act(page, "Undo", isMobile);
  await expect(written).toBeHidden();
  await expect(contentButton(page, GETTING_STARTED)).toBeVisible();
  await act(page, "Redo", isMobile);
  await expect(written).toBeVisible();
  await page.keyboard.press("Control+z");
  await expect(written).toBeHidden();
  await page.keyboard.press("Control+y");
  await expect(written).toBeVisible();

  // What was saved is there on the next visit, until the documentation is reset.
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(written).toBeVisible();
  await act(page, "Reset", isMobile);
  await confirm(page, "Reset to the original documentation?", "Reset");
  await expect(written).toBeHidden();
  await expect(contentButton(page, GETTING_STARTED)).toBeVisible();
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(contentButton(page, GETTING_STARTED)).toBeVisible();
});

test("starts a documentation from nothing with every kind of container, a page made of them and its menu", async ({ page, isMobile }) => {
  test.slow();
  await openStudio(page);
  await act(page, "Clear all", isMobile);
  await confirm(page, "Clear everything?", "Clear all");
  await expect(page.getByRole("heading", { name: "This documentation has no page yet." })).toBeVisible();

  const kinds = [
    "Text (Markdown)", "Source code of a repository", "HTML page", "Video", "Audio", "PDF",
    "Diagram (Mermaid)", "Program", "Files to download", "Cover", "Links",
  ];
  for (const kind of kinds) {
    const title = `My ${kind.split(" ")[0].toLowerCase()}`;
    await act(page, "Add", isMobile);
    const dialog = page.getByRole("dialog", { name: "Add to the documentation", exact: true });
    await dialog.getByRole("combobox", { name: "Type", exact: true }).selectOption({ label: kind });
    await dialog.getByRole("textbox", { name: "Title", exact: true }).fill(title);
    await dialog.getByRole("button", { name: "Create", exact: true }).click();
    // What was added opens at once, to be written.
    const editor = page.getByRole("dialog", { name: `${kind}: ${title}`, exact: true });
    await expect(editor).toBeVisible();
    await editor.getByRole("button", { name: "Cancel", exact: true }).click();
    await expect(contentButton(page, `${kind}: ${title}`)).toBeVisible();
  }

  // A title that is taken is refused where it was written.
  await act(page, "Add", isMobile);
  const taken = page.getByRole("dialog", { name: "Add to the documentation", exact: true });
  await taken.getByRole("textbox", { name: "Title", exact: true }).fill("My text");
  await taken.getByRole("button", { name: "Create", exact: true }).click();
  await expect(taken.getByRole("alert")).toContainText("There is already a file with that name");
  await taken.getByRole("button", { name: "Cancel", exact: true }).click();

  // The video is given its address through the form.
  await page.getByRole("tab", { name: "Search", exact: true }).click();
  const search = page.getByRole("tabpanel", { name: "Search", exact: true });
  await search.getByRole("searchbox", { name: "Search", exact: true }).fill("my video");
  await search.getByRole("region", { name: "Containers", exact: true }).getByRole("button", { name: "Edit: My video", exact: true }).click();
  const video = page.getByRole("dialog", { name: "Video: My video", exact: true });
  await video.getByRole("combobox", { name: "video › videoType › en", exact: true }).selectOption("vimeo");
  await video.getByRole("textbox", { name: "video › pathVideo › en", exact: true }).fill("76979871");
  await expect(video.getByRole("textbox", { name: "JSON of this part", exact: true })).toHaveValue(/"en": "vimeo"[\s\S]*"en": "76979871"/);
  await video.getByRole("button", { name: "Save", exact: true }).click();
  await search.getByRole("button", { name: "Open: My video", exact: true }).click();
  await expect(page.locator('iframe[src*="76979871"]')).toBeVisible();

  // A page made of two of the containers.
  await act(page, "Add", isMobile);
  const adding = page.getByRole("dialog", { name: "Add to the documentation", exact: true });
  await adding.getByRole("combobox", { name: "Type", exact: true }).selectOption({ label: "Page made of containers" });
  await adding.getByRole("textbox", { name: "Title", exact: true }).fill("Both");
  await adding.getByRole("button", { name: "Create", exact: true }).click();
  const composed = page.getByRole("dialog", { name: /^Page made of containers: #\d+$/ });
  await composed.getByRole("button", { name: "Add item: blocks", exact: true }).click();
  await composed.getByRole("button", { name: "Add item: blocks", exact: true }).click();
  await composed.getByRole("combobox", { name: "blocks › 1 › type", exact: true }).selectOption("links");
  await composed.getByRole("combobox", { name: "blocks › 1 › routeId", exact: true }).selectOption("11");
  await composed.getByRole("button", { name: "Save", exact: true }).click();
  await expect(composed).toBeHidden();
  await expect(contentButton(page, "Text (Markdown): My text")).toBeVisible();
  await expect(contentButton(page, "Links: My links")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Edit: Page made of containers: #\d+$/ })).toBeVisible();

  // The menu: an item is renamed and given an item of its own under it.
  await act(page, "Menu", isMobile);
  const menu = page.getByRole("dialog", { name: "Menu and submenus", exact: true });
  await menu.getByRole("button", { name: "My text", exact: true }).click();
  await menu.getByRole("textbox", { name: "menusHeaderMd › 0 › en › title", exact: true }).fill("Start here");
  await menu.getByRole("combobox", { name: "menusHeaderMd › 0 › Add option", exact: true }).selectOption("submenus");
  await menu.getByRole("button", { name: "Add item: menusHeaderMd › 0 › submenus", exact: true }).click();
  await menu.getByRole("textbox", { name: "menusHeaderMd › 0 › submenus › 0 › en › title", exact: true }).fill("Watch the video");
  // What an item opens is written, or chosen among what the documentation has.
  const target = "menusHeaderMd › 0 › submenus › 0 › en › pathClick";
  await menu.getByRole("button", { name: `Choose from the documentation: ${target}`, exact: true }).click();
  const targets = page.getByRole("dialog", { name: target, exact: true });
  await targets.getByRole("searchbox", { name: "Filter the fields", exact: true }).fill("my video");
  await targets.getByRole("button", { name: "My video · video 4", exact: true }).click();
  await expect(menu.getByRole("textbox", { name: target, exact: true })).toHaveValue("page:4");
  await menu.getByRole("button", { name: "Save", exact: true }).click();
  await expect(menu).toBeHidden();
  await page.getByRole("tab", { name: "Search", exact: true }).click();
  await search.getByRole("searchbox", { name: "Search", exact: true }).fill("watch the video");
  await expect(search.getByText("Start here / Watch the video", { exact: true })).toBeVisible();
  expect(await overflow(page)).toBeLessThanOrEqual(1);

  // A container is taken out of the page made of it where that page shows it, and stays in the documentation while its menu opens it.
  await page.getByRole("tab", { name: "Documentation", exact: true }).click();
  await onBar(page, "Remove", "Links: My links");
  await confirm(page, "Remove this?", "Remove");
  await expect(done(page, "Removed.")).toBeVisible();
  await expect(contentButton(page, "Links: My links")).toBeHidden();
  await expect(contentButton(page, "Text (Markdown): My text")).toBeVisible();
  await page.getByRole("tab", { name: "Search", exact: true }).click();
  await search.getByRole("searchbox", { name: "Search", exact: true }).fill("my links");
  await expect(search.getByRole("button", { name: "Open: My links", exact: true })).toBeVisible();

  // On a page of its own, a container another page is made of is kept; another one goes with its menu item.
  await search.getByRole("searchbox", { name: "Search", exact: true }).fill("my text");
  await search.getByRole("button", { name: "Open: My text", exact: true }).click();
  await onBar(page, "Remove", "Text (Markdown): My text");
  await confirm(page, "Remove this?", "Remove");
  await expect(page.getByRole("alert").filter({ hasText: "A page is made of this container" })).toBeVisible();
  await page.getByRole("alert").getByRole("button", { name: "Close", exact: true }).click();
  await page.getByRole("tab", { name: "Search", exact: true }).click();
  await search.getByRole("searchbox", { name: "Search", exact: true }).fill("my pdf");
  await search.getByRole("button", { name: "Open: My pdf", exact: true }).click();
  await onBar(page, "Remove", "PDF: My pdf");
  await confirm(page, "Remove this?", "Remove");
  await page.getByRole("tab", { name: "Search", exact: true }).click();
  await search.getByRole("searchbox", { name: "Search", exact: true }).fill("my pdf");
  await expect(search.getByRole("status")).toHaveText("Nothing found.");
});

test("finds a setting, exports the documentation and imports it again", async ({ page, isMobile }) => {
  await openStudio(page);
  await page.keyboard.press("/");
  const search = page.getByRole("tabpanel", { name: "Search", exact: true });
  const query = search.getByRole("searchbox", { name: "Search", exact: true });
  await expect(query).toBeFocused();
  await query.fill("headername");
  await search.getByRole("button", { name: "Edit: headerName", exact: true }).click();
  const settings = page.getByRole("dialog", { name: "Settings of the site", exact: true });
  // The form opens on the setting that was found.
  await expect(settings.getByRole("searchbox", { name: "Filter the fields", exact: true })).toHaveValue("headerName");
  await settings.getByRole("textbox", { name: "headerName", exact: true }).fill("Studio Docs");
  await settings.getByRole("button", { name: "Save", exact: true }).click();
  await page.getByRole("tab", { name: "Documentation", exact: true }).click();
  await expect(page.getByRole("banner").getByText("Studio Docs", { exact: true })).toBeVisible();

  // The JSON context is not kept while the documentation is written: it is written when the documentation is exported.
  await page.getByRole("tab", { name: "Search", exact: true }).click();
  await query.fill(JSON_CONTEXT);
  await expect(search.getByRole("status").first()).toHaveText("Nothing found.");
  await page.getByRole("tab", { name: "Documentation", exact: true }).click();

  const ready = page.waitForEvent("download");
  await act(page, "Export", isMobile);
  await page.getByRole("dialog", { name: "Export as", exact: true }).getByRole("button", { name: "ZIP", exact: true }).click();
  const file = await ready;
  expect(file.suggestedFilename()).toBe("gitpagedocs.zip");
  const saved = test.info().outputPath("documentation.zip");
  await file.saveAs(saved);

  await act(page, "Clear all", isMobile);
  await confirm(page, "Clear everything?", "Clear all");
  await expect(page.getByRole("heading", { name: "This documentation has no page yet." })).toBeVisible();
  await act(page, "Import", isMobile);
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("dialog", { name: "Import", exact: true }).getByRole("button", { name: "Files or ZIP", exact: true }).click();
  await (await chooser).setFiles(saved);
  // A whole documentation takes the place of the one being written, which is asked first.
  await confirm(page, "Replace the whole documentation?", "Replace");
  await expect(page.getByRole("banner").getByText("Studio Docs", { exact: true })).toBeVisible();
  await expect(contentButton(page, GETTING_STARTED)).toBeVisible();

  // What was exported carries the JSON context of each language, with the documentation as it was by then.
  await page.getByRole("tab", { name: "Search", exact: true }).click();
  await query.fill(JSON_CONTEXT);
  await search.getByRole("region", { name: "Files", exact: true }).getByRole("button", { name: "File actions: contextjsondocs.json", exact: true }).click();
  const stored = page.waitForEvent("download");
  await page.getByRole("dialog", { name: "File: contextjsondocs.json", exact: true }).getByRole("button", { name: "Download", exact: true }).click();
  const context = JSON.parse(readFileSync(await (await stored).path(), "utf8"));
  expect(context).toMatchObject({ format: "gitpagedocs-json-context", language: "pt", configuration: { site: { headerName: "Studio Docs" } } });
  expect(context.pages.length).toBeGreaterThan(50);
});

test("saves, moves and removes a file from the search, and shows the PDF the documentation keeps", async ({ page, isMobile }) => {
  await openStudio(page);
  await page.getByRole("tab", { name: "Search", exact: true }).click();
  const search = page.getByRole("tabpanel", { name: "Search", exact: true });
  const query = search.getByRole("searchbox", { name: "Search", exact: true });
  const files = search.getByRole("region", { name: "Files", exact: true });
  /** Opens what is done to a file, which is a list at the center of the screen. */
  const fileActions = async (path: string): Promise<Locator> => {
    const name = path.slice(path.lastIndexOf("/") + 1);
    await query.fill(path);
    await files.getByRole("button", { name: `File actions: ${name}`, exact: true }).click();
    const actions = page.getByRole("dialog", { name: `File: ${name}`, exact: true });
    await expect(actions).toBeVisible();
    return actions;
  };

  // A file is given another path, and what showed it shows it where it is now.
  const page1 = `${VERSION_FOLDER}en/md/getting-started.md`;
  const moved = `${VERSION_FOLDER}en/md/first-steps.md`;
  const actions = await fileActions(page1);
  if (isMobile) await expectCentered(page, actions);
  await actions.getByRole("button", { name: "Rename", exact: true }).click();
  const rename = page.getByRole("dialog", { name: "Rename", exact: true });
  const path = rename.getByRole("textbox", { name: "Path", exact: true });
  await expect(path).toHaveValue(page1);
  await path.fill(`${VERSION_FOLDER}pt/md/getting-started.md`);
  await rename.getByRole("button", { name: "Rename", exact: true }).click();
  await expect(rename.getByRole("alert")).toContainText("There is already a file with that name");
  await path.fill(moved);
  await rename.getByRole("button", { name: "Rename", exact: true }).click();
  await expect(rename).toBeHidden();
  await expect(page.getByRole("status").filter({ hasText: "The file has its new path." })).toBeVisible();
  await query.fill(page1);
  await expect(search.getByRole("status").first()).toHaveText("Nothing found.");
  await page.getByRole("tab", { name: "Documentation", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Getting Started", level: 1 }).first()).toBeVisible();

  // It is saved as it is, under its own name.
  await page.getByRole("tab", { name: "Search", exact: true }).click();
  const saved = page.waitForEvent("download");
  await (await fileActions(moved)).getByRole("button", { name: "Download", exact: true }).click();
  expect((await saved).suggestedFilename()).toBe("first-steps.md");

  // A file the documentation cannot do without is kept; another one is removed once it is confirmed.
  await (await fileActions("gitpagedocs/config.json")).getByRole("button", { name: "Remove", exact: true }).click();
  await confirm(page, "Remove this file?", "Remove");
  await expect(page.getByRole("alert").filter({ hasText: "The documentation cannot do without this file" })).toBeVisible();
  await page.getByRole("alert").getByRole("button", { name: "Close", exact: true }).click();
  await (await fileActions(moved)).getByRole("button", { name: "Remove", exact: true }).click();
  await confirm(page, "Remove this file?", "Remove");
  await expect(page.getByRole("status").filter({ hasText: "Removed." })).toBeVisible();
  // What showed the file still names it, and has nothing to show: only the file is gone.
  await query.fill(moved);
  await expect(search.getByRole("region", { name: "Containers", exact: true })).toBeVisible();
  await expect(files).toBeHidden();
  expect(await overflow(page)).toBeLessThanOrEqual(1);

  // A PDF the documentation keeps among its files is shown, not fetched from a site.
  await query.fill("project guide pdf english");
  await search.getByRole("button", { name: "Open: Project guide PDF (English)", exact: true }).click();
  const pdf = page.getByRole("main").getByRole("article").filter({ has: page.getByRole("button", { name: "Download PDF", exact: true }) });
  await expect(pdf.getByRole("button", { name: "Download PDF", exact: true })).toBeVisible();
  await expect(pdf.getByText("PDF unavailable")).toBeHidden();
});

test("starts a version as a copy of the one being written", async ({ page, isMobile }) => {
  await openStudio(page);
  await act(page, "Add", isMobile);
  const dialog = page.getByRole("dialog", { name: "Add to the documentation", exact: true });
  await dialog.getByRole("combobox", { name: "Type", exact: true }).selectOption({ label: "Version" });
  const name = dialog.getByRole("textbox", { name: "Name of the version", exact: true });
  await name.fill("0.0.60");
  await dialog.getByRole("button", { name: "Create", exact: true }).click();
  await expect(dialog.getByRole("alert")).toContainText("There is already a version with that name");
  await name.fill("not a version");
  await dialog.getByRole("button", { name: "Create", exact: true }).click();
  await expect(dialog.getByRole("alert")).toContainText("Name a version with letters, numbers, dots and hyphens.");
  await name.fill("1.0.0-next");
  await dialog.getByRole("button", { name: "Create", exact: true }).click();
  await expect(dialog).toBeHidden();
  // The documentation is the copy now: the same pages, written in the new version.
  await expect(contentButton(page, GETTING_STARTED)).toBeVisible();

  await page.getByRole("tab", { name: "Search", exact: true }).click();
  const search = page.getByRole("tabpanel", { name: "Search", exact: true });
  const query = search.getByRole("searchbox", { name: "Search", exact: true });
  await query.fill("docsversion");
  await expect(search.getByRole("region", { name: "Settings of the site", exact: true }).getByText("1.0.0-next", { exact: true })).toBeVisible();
  await query.fill("versions/1.0.0-next/en/md/getting-started.md");
  await expect(search.getByRole("region", { name: "Files", exact: true }).getByText("gitpagedocs/docs/versions/1.0.0-next/en/md/getting-started.md", { exact: true })).toBeVisible();
  // Undo goes back to the version it was copied from.
  await page.getByRole("tab", { name: "Documentation", exact: true }).click();
  await act(page, "Undo", isMobile);
  await page.getByRole("tab", { name: "Search", exact: true }).click();
  await query.fill("versions/1.0.0-next/");
  await expect(search.getByRole("status").first()).toHaveText("Nothing found.");
});

test("speaks the language of the documentation and opens its choices at the center of a small screen", async ({ page, isMobile }) => {
  await page.goto("/create-docs/?lang=pt", { waitUntil: "domcontentloaded" });
  const dock = page.getByRole("navigation", { name: "Estúdio de documentação" });
  await expect(dock).toBeVisible();
  await expect(dock.getByRole("tab", { name: "Pesquisar", exact: true })).toBeVisible();
  await dock.getByRole("button", { name: "Adicionar", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Adicionar à documentação", exact: true });
  const type = dialog.getByRole("combobox", { name: "Tipo", exact: true });
  await expect(type).toHaveValue("md");
  await type.focus();
  await page.keyboard.press("Enter");
  const choices = page.getByRole("dialog", { name: "Tipo", exact: true });
  if (!isMobile) {
    // A large screen keeps the list of the field itself.
    await expect(choices).toBeHidden();
    return;
  }
  await expect(choices).toBeVisible();
  await expectCentered(page, choices);
  await choices.getByRole("button", { name: "Vídeo", exact: true }).click();
  await expect(choices).toBeHidden();
  await expect(type).toHaveValue("video");
  await dialog.getByRole("button", { name: "Cancelar", exact: true }).click();

  await dock.getByRole("button", { name: "Mais", exact: true }).click();
  const more = page.getByRole("dialog", { name: "Ações", exact: true });
  await expectCentered(page, more);
  for (const name of ["Cabeçalho", "Rodapé", "Navegação", "Menu", "Aparência", "Temas", "Configurações", "Importar", "Exportar", "Resetar", "Apagar tudo"]) {
    await expect(more.getByRole("button", { name, exact: true })).toBeVisible();
  }
  expect(await overflow(page)).toBeLessThanOrEqual(1);
});

test("ends with its footer, which goes down to the end of the window and is read above the bar of the studio, which spans every screen", async ({ page }) => {
  await openStudio(page);
  const dock = page.getByRole("navigation", { name: "Documentation studio" });
  const footer = page.getByRole("tabpanel", { name: "Documentation", exact: true }).locator("footer");
  await expect(footer).toBeAttached();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  // At the very end of the page, what the footer says is read above the bar, and no strip of the page shows behind the bar.
  await expect.poll(async () => {
    const bar = await dock.boundingBox();
    const low = await footer.evaluate((band) => ({
      // A screen that draws a pixel with a fraction of another places the band a fraction of a pixel off the end of the window.
      under: Math.round(Math.abs(innerHeight - band.getBoundingClientRect().bottom)),
      said: Math.round(band.firstElementChild?.getBoundingClientRect().bottom ?? Number.NaN),
    }));
    return bar ? { under: low.under, isReadAboveTheBar: low.said <= Math.round(bar.y) } : null;
  }).toEqual({ under: 0, isReadAboveTheBar: true });

  const fit = await dock.evaluate((bar) => {
    const box = bar.getBoundingClientRect();
    const groups = [...bar.children].map(group => group.getBoundingClientRect());
    return {
      scrolls: bar.scrollWidth - bar.clientWidth,
      left: Math.round(box.left),
      right: Math.round(innerWidth - box.right),
      under: Math.round(innerHeight - box.bottom),
      height: Math.round(box.height),
      before: Math.round((groups.at(0)?.left ?? Number.NaN) - box.left),
      after: Math.round(box.right - (groups.at(-1)?.right ?? Number.NaN)),
    };
  });
  expect(fit.scrolls).toBeLessThanOrEqual(1);
  // The bar goes from one side of the window to the other and down to its end: nothing of the page shows around it.
  expect(fit).toMatchObject({ left: 0, right: 0, under: 0 });
  // It is as tall as the room the footer keeps for it: no empty strip of the footer shows above it.
  expect(await footer.evaluate(band => Math.round(Number.parseFloat(getComputedStyle(band, "::after").height)))).toBe(fit.height);
  // Its actions are at the middle of the screen, whatever it has room to show.
  expect(Math.abs(fit.before - fit.after)).toBeLessThanOrEqual(2);
  expect(await overflow(page)).toBeLessThanOrEqual(1);
});

test("edits what a container shows, copies it below, moves it, gives it more pages and removes it", async ({ page, isMobile }) => {
  test.slow();
  await openStudio(page);
  const copy = `${GETTING_STARTED} (2)`;
  const SECOND_PART = "Text (Markdown): Second part";
  const top = async (name: string): Promise<number> => (await contentButton(page, name).boundingBox())?.y ?? Number.NaN;
  const isAbove = (first: string, second: string) => async (): Promise<boolean> => (await top(first)) < (await top(second));

  // What the container shows opens at once, in the language being read.
  await contentButton(page, GETTING_STARTED).click();
  const editor = page.getByRole("dialog", { name: GETTING_STARTED, exact: true });
  await expect(editor.getByRole("textbox", { name: "Text", exact: true })).toHaveValue(/^# Getting Started/);
  await editor.getByRole("button", { name: "Cancel", exact: true }).click();

  // A copy stands right below what it copies, on a page made of both.
  await onBar(page, "Duplicate below", GETTING_STARTED);
  await expect(done(page, "Duplicated.")).toBeVisible();
  await expect(contentButton(page, copy)).toBeVisible();
  await expect(page.getByRole("button", { name: /^Edit: Page made of containers: #\d+$/ })).toBeVisible();
  await expect.poll(isAbove(GETTING_STARTED, copy)).toBe(true);

  // It is moved by its buttons, on every screen.
  await onBar(page, "Move up", copy);
  await expect(done(page, "Moved.")).toBeVisible();
  await expect.poll(isAbove(copy, GETTING_STARTED)).toBe(true);
  if (!isMobile) {
    // Where there is a pointer that drags, it is also dragged by its handle onto the bar of another.
    const bar = contentButton(page, GETTING_STARTED).locator("xpath=ancestor::div[1]");
    const grip = page.getByTitle("Drag to move").first();
    const held = await grip.boundingBox();
    if (!held) throw new Error("The handle is not on the screen.");
    await grip.hover();
    await page.mouse.down();
    // The drag starts where the handle is, before the page scrolls to where it ends.
    await page.mouse.move(held.x + held.width / 2 + DRAG_START, held.y + held.height / 2 + DRAG_START);
    // A pointer moves more than once over where it drops.
    await bar.hover();
    await bar.hover();
    await expect(bar).toHaveAttribute("data-drop", "true");
    await page.mouse.up();
    await expect.poll(isAbove(GETTING_STARTED, copy)).toBe(true);
  } else {
    await onBar(page, "Move down", copy);
    await expect.poll(isAbove(GETTING_STARTED, copy)).toBe(true);
  }
  expect(await overflow(page)).toBeLessThanOrEqual(1);

  // A container is given another page, which it shows after itself, one at a time.
  await onBar(page, "New page in sequence", GETTING_STARTED);
  const naming = page.getByRole("dialog", { name: "Add a page to this container", exact: true });
  await naming.getByRole("textbox", { name: "Title", exact: true }).fill("Second part");
  await naming.getByRole("button", { name: "Create", exact: true }).click();
  const second = page.getByRole("dialog", { name: SECOND_PART, exact: true });
  await second.getByRole("textbox", { name: "Text", exact: true }).fill("# Written after the first\n\nThe second page.");
  await second.getByRole("button", { name: "Save", exact: true }).click();
  await expect(second).toBeHidden();
  const pages = page.getByRole("main").getByRole("navigation", { name: "Pages", exact: true });
  const written = page.getByRole("heading", { name: "Written after the first", level: 1 });
  await expect(pages.getByRole("status")).toHaveText("Pages 1 / 2");
  await pages.getByRole("button", { name: "Next page", exact: true }).click();
  await expect(written).toBeVisible();
  await expect(pages.getByRole("status")).toHaveText("Pages 2 / 2");

  // The bar is the one of the page being read: that page is copied after itself, and the next one joins the same sequence.
  await onBar(page, "Duplicate below", SECOND_PART);
  await expect(done(page, "Duplicated.")).toBeVisible();
  await expect(pages.getByRole("status")).toHaveText("Pages 2 / 3");
  await onBar(page, "New page in sequence", SECOND_PART);
  await naming.getByRole("textbox", { name: "Title", exact: true }).fill("Last part");
  await naming.getByRole("button", { name: "Create", exact: true }).click();
  await page.getByRole("dialog", { name: "Text (Markdown): Last part", exact: true }).getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(pages.getByRole("status")).toHaveText("Pages 2 / 4");

  // The bar of the studio edits whatever the page shows: each container, and each page of the one that shows several.
  await act(page, "Content", isMobile);
  const shown = page.getByRole("dialog", { name: "Edit the content of", exact: true });
  for (const name of [GETTING_STARTED, SECOND_PART, `${SECOND_PART} (2)`, "Text (Markdown): Last part", copy]) {
    await expect(shown.getByRole("button", { name, exact: true })).toBeVisible();
  }
  await shown.getByRole("button", { name: "Close", exact: true }).click();

  // The page being read leaves the sequence, which goes on with the others.
  await onBar(page, "Remove", SECOND_PART);
  await confirm(page, "Remove this?", "Remove");
  await expect(pages.getByRole("status")).toHaveText("Pages 2 / 3");
  await expect(contentButton(page, `${SECOND_PART} (2)`)).toBeVisible();
  await expect(written).toBeVisible();

  // The copy of the container is removed from the page; what it copied stays.
  await onBar(page, "Remove", copy);
  await confirm(page, "Remove this?", "Remove");
  await expect(contentButton(page, copy)).toBeHidden();
  await expect(written).toBeVisible();
  expect(await overflow(page)).toBeLessThanOrEqual(1);
});

test("edits the header, the footer, the navigation and the look of the site, each by a button of the bar", async ({ page, isMobile }) => {
  await openStudio(page);
  const json = (dialog: Locator): Locator => dialog.getByRole("textbox", { name: "JSON of this part", exact: true });

  await act(page, "Header", isMobile);
  const header = page.getByRole("dialog", { name: "Settings of the site: Header", exact: true });
  // Only what the header is made of is edited here.
  await expect(json(header)).toHaveValue(/"headerName"/);
  await expect(json(header)).not.toHaveValue(/footerEnabled|defaultTheme|nestedMenusEnabled/);
  await header.getByRole("textbox", { name: "headerName", exact: true }).fill("Studio Header");
  await header.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("banner").getByText("Studio Header", { exact: true })).toBeVisible();

  await act(page, "Footer", isMobile);
  const footer = page.getByRole("dialog", { name: "Settings of the site: Footer", exact: true });
  await expect(json(footer)).toHaveValue(/"footerEnabled"/);
  await expect(json(footer)).not.toHaveValue(/headerName|defaultTheme/);
  await footer.getByRole("textbox", { name: "footerLinkName", exact: true }).fill("Studio Footer");
  await footer.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("tabpanel", { name: "Documentation", exact: true }).locator("footer")).toContainText("Studio Footer");

  await act(page, "Navigation", isMobile);
  const navigation = page.getByRole("dialog", { name: "Settings of the site: Navigation", exact: true });
  await expect(json(navigation)).toHaveValue(/"nestedMenusEnabled"/);
  await expect(json(navigation)).not.toHaveValue(/headerName|footerEnabled/);
  await navigation.getByRole("button", { name: "Cancel", exact: true }).click();

  await act(page, "Appearance", isMobile);
  const look = page.getByRole("dialog", { name: "Settings of the site: Appearance", exact: true });
  await expect(json(look)).toHaveValue(/"defaultTheme"/);
  await expect(json(look)).not.toHaveValue(/headerName|footerEnabled|nestedMenusEnabled/);
  expect(await overflow(page)).toBeLessThanOrEqual(1);
  await look.getByRole("button", { name: "Cancel", exact: true }).click();

  // What was saved in a part of the settings is in the settings as a whole, with everything else as it was.
  await act(page, "Settings", isMobile);
  const settings = page.getByRole("dialog", { name: "Settings of the site", exact: true });
  await expect(json(settings)).toHaveValue(/"headerName": "Studio Header"[\s\S]*"footerLinkName": "Studio Footer"|"footerLinkName": "Studio Footer"[\s\S]*"headerName": "Studio Header"/);
  await settings.getByRole("button", { name: "Cancel", exact: true }).click();
});

test("arranges the menu: an item goes under another and out again, and each row of the menu opens it where it is", async ({ page, isMobile }) => {
  await openStudio(page);
  await act(page, "Menu", isMobile);
  const menu = page.getByRole("dialog", { name: "Menu and submenus", exact: true });
  const json = menu.getByRole("textbox", { name: "JSON of this part", exact: true });
  const firstIds = async (): Promise<number[]> => (JSON.parse(await json.inputValue()) as { menusHeaderMd: { id: number }[] }).menusHeaderMd.map(item => item.id);
  const before = await firstIds();

  // The first item has none above it to go under.
  await expect(menu.getByRole("button", { name: "Move under the item above: menusHeaderMd › Getting Started", exact: true })).toBeDisabled();
  await menu.getByRole("button", { name: "Move under the item above: menusHeaderMd › Project overview", exact: true }).click();
  expect(await firstIds()).toEqual(before.filter((_, position) => position !== 1));
  await menu.getByRole("button", { name: "Getting Started", exact: true }).click();
  await menu.getByRole("button", { name: "Move out of the submenu: menusHeaderMd › 0 › submenus › Project overview", exact: true }).click();
  expect(await firstIds()).toEqual(before);

  // The order of the menus, by the type of what each opens, is edited with them.
  await menu.getByRole("button", { name: "hierarchyMenu", exact: true }).click();
  await menu.getByRole("spinbutton", { name: "hierarchyMenu › md", exact: true }).fill("42");
  await expect(json).toHaveValue(/"hierarchyMenu": \{[^}]*"md": 42/);
  await menu.getByRole("button", { name: "Cancel", exact: true }).click();

  // Each row of the menu of the documentation has a pencil, which opens the menu on that row.
  await page.getByRole("button", { name: "Menu", exact: true }).first().click();
  const pencil = page.getByRole("button", { name: "Edit in the menu: Project overview", exact: true });
  await expect(pencil).toBeVisible();
  await pencil.click();
  await expect(menu.getByRole("searchbox", { name: "Filter the fields", exact: true })).toHaveValue("Project overview");
  await expect(menu.getByRole("button", { name: "Project overview", exact: true })).toBeVisible();
  expect(await overflow(page)).toBeLessThanOrEqual(1);
  await menu.getByRole("button", { name: "Cancel", exact: true }).click();
});

test("chooses an icon among all there are, and a color with the color field of the browser", async ({ page, isMobile }) => {
  await openStudio(page);
  await act(page, "Header", isMobile);
  const header = page.getByRole("dialog", { name: "Settings of the site: Header", exact: true });
  await header.getByRole("searchbox", { name: "Filter the fields", exact: true }).fill("themeSelector");
  const tag = header.getByRole("textbox", { name: "icons › themeSelector › tag", exact: true });
  const before = await tag.inputValue();

  // One click opens every icon there is, on the family of the one the field names.
  await header.getByRole("button", { name: "Choose an icon: icons › themeSelector › tag", exact: true }).click();
  const picker = page.getByRole("dialog", { name: "Choose an icon", exact: true });
  await expect(picker.getByRole("status")).toHaveText(/^\d+ icons$/);
  if (isMobile) await expectCentered(page, picker);
  await picker.getByRole("searchbox", { name: "Search the icons", exact: true }).fill("no such icon at all");
  await expect(picker.getByText("No icon with that name.", { exact: true })).toBeVisible();
  // Another family is searched as the first was.
  await picker.getByRole("combobox", { name: "Icon family", exact: true }).selectOption("Fi");
  await picker.getByRole("searchbox", { name: "Search the icons", exact: true }).fill("droplet");
  await picker.getByRole("button", { name: "FiDroplet", exact: true }).click();
  await expect(picker).toBeHidden();
  await expect(tag).toHaveValue("FiDroplet");
  expect(before).not.toBe("FiDroplet");
  expect(await overflow(page)).toBeLessThanOrEqual(1);
  await header.getByRole("button", { name: "Cancel", exact: true }).click();
});

test("makes themes of the project, brings a template in, offers some of the official ones and names the folders", async ({ page, isMobile }) => {
  test.slow();
  await openStudio(page);
  await act(page, "Themes", isMobile);
  const themes = page.getByRole("dialog", { name: "Themes of the site", exact: true });
  const offered = themes.getByRole("status");
  await expect(offered).toHaveText(/^(\d+) of \1 offered$/);
  if (isMobile) await expectCentered(page, themes);

  // The themes are searched by name.
  const themeSearch = themes.getByRole("searchbox", { name: "Search the themes", exact: true });
  await themeSearch.fill("nord");
  await expect(themes.getByRole("listitem").first()).toContainText("Nord");
  await themeSearch.fill("no theme is called this");
  await expect(themes.getByText("No theme with that name.", { exact: true })).toBeVisible();
  await themeSearch.fill("");

  // A new theme is two, one for each mode, unless one mode is asked for. Its colors open to be chosen.
  await themes.getByRole("button", { name: "New theme", exact: true }).click();
  const fresh = page.getByRole("dialog", { name: "New theme", exact: true });
  await expect(fresh.getByRole("combobox", { name: "Mode", exact: true })).toHaveValue("pair");
  await fresh.getByRole("textbox", { name: "Name of the theme", exact: true }).fill("Ocean");
  await fresh.getByRole("button", { name: "Create", exact: true }).click();
  const colors = page.getByRole("dialog", { name: "File: gitpagelayouts/templates/ocean-dark.json", exact: true });
  await expect(colors.getByRole("searchbox", { name: "Filter the fields", exact: true })).toHaveValue("colors");
  await expect(colors.getByLabel("Choose a color: colors › primary", { exact: true })).toBeVisible();
  await colors.getByLabel("Choose a color: colors › primary", { exact: true }).fill("#0ea5e9");
  await expect(colors.getByRole("textbox", { name: "colors › primary", exact: true })).toHaveValue("#0ea5e9");
  expect(await overflow(page)).toBeLessThanOrEqual(1);
  await colors.getByRole("button", { name: "Save", exact: true }).click();
  await expect(colors).toBeHidden();

  // The project keeps a list of its own now: its two themes, and the theme the site opens with.
  await act(page, "Themes", isMobile);
  await expect(themes.getByRole("listitem").filter({ hasText: "Ocean Dark" })).toContainText("yours");
  await expect(themes.getByRole("listitem").filter({ hasText: "Ocean Light" })).toContainText("yours");
  await expect(offered).not.toHaveText(/^(\d+) of \1 offered$/);

  // A template is brought in from a file of JSON. One named as a theme there already is stays out, and the dialog says why.
  const bringIn = async (id: string, name: string): Promise<void> => {
    const template = test.info().outputPath(`${id}.json`);
    writeFileSync(template, JSON.stringify({
      id, name, author: "Tests", version: "1.0.0", mode: "dark", supportsLightAndDarkModes: false,
      colors: { background: "#1a0f0a", primary: "#f97316", text: "#fff7ed" }, typography: {}, components: {}, animations: {},
    }));
    const chooser = page.waitForEvent("filechooser");
    await themes.getByRole("button", { name: "Import a template (JSON)", exact: true }).click();
    await (await chooser).setFiles(template);
  };
  // One of the official themes is ticked first: what is ticked and not saved yet stays ticked while a template comes in.
  await themeSearch.fill("nord dark");
  await themes.getByRole("checkbox", { name: "Nord Dark", exact: true }).check();
  await themeSearch.fill("");
  await bringIn("nord-dark", "Nord Dark");
  await expect(themes.getByRole("alert")).toHaveText("There is already a theme with that name: nord-dark");
  await bringIn("brand-dark", "Brand Dark");
  await expect(themes.getByRole("listitem").filter({ hasText: "Brand Dark" })).toContainText("yours");
  await expect(themes.getByRole("alert")).toBeHidden();

  // The official theme is offered besides, and a theme of the project is removed.
  await themeSearch.fill("nord dark");
  await expect(themes.getByRole("checkbox", { name: "Nord Dark", exact: true })).toBeChecked();
  await themes.getByRole("button", { name: "Save", exact: true }).click();
  await expect(themes).toBeHidden();
  await act(page, "Themes", isMobile);
  await themeSearch.fill("nord dark");
  await expect(themes.getByRole("checkbox", { name: "Nord Dark", exact: true })).toBeChecked();
  await themeSearch.fill("brand");
  await themes.getByRole("button", { name: "Remove: Brand Dark", exact: true }).click();
  await confirm(page, "Remove this?", "Remove");

  // The folders are given other names, which the exported documentation is written under.
  await act(page, "Themes", isMobile);
  await expect(themes.getByRole("listitem").filter({ hasText: "Brand Dark" })).toHaveCount(0);
  await themes.getByRole("button", { name: "Folders", exact: true }).click();
  const folders = page.getByRole("dialog", { name: "Folders of the project", exact: true });
  await expect(folders.getByRole("textbox", { name: "Documentation folder", exact: true })).toHaveValue("gitpagedocs");
  await folders.getByRole("textbox", { name: "Documentation folder", exact: true }).fill("docs");
  await folders.getByRole("textbox", { name: "Layouts folder", exact: true }).fill("docs");
  await folders.getByRole("button", { name: "Save", exact: true }).click();
  await expect(folders.getByRole("alert")).toContainText("Name a folder inside the project");
  await folders.getByRole("textbox", { name: "Layouts folder", exact: true }).fill("layouts");
  await folders.getByRole("button", { name: "Save", exact: true }).click();
  await expect(folders).toBeHidden();

  const ready = page.waitForEvent("download");
  await act(page, "Export", isMobile);
  await page.getByRole("dialog", { name: "Export as", exact: true }).getByRole("button", { name: "ZIP", exact: true }).click();
  const names = zipNames(readFileSync(await (await ready).path()));
  expect(names).toContain("gitpagedocsconfig.json");
  expect(names).toContain("docs/config.json");
  expect(names).toContain("layouts/templates/ocean-dark.json");
  expect(names.filter(name => name.startsWith("gitpagedocs/") || name.startsWith("gitpagelayouts/"))).toEqual([]);

  // A theme whose file is gone cannot be opened: its dialog leaves, and the studio says why with nothing over it.
  await page.getByRole("tab", { name: "Search", exact: true }).click();
  const search = page.getByRole("tabpanel", { name: "Search", exact: true });
  await search.getByRole("searchbox", { name: "Search", exact: true }).fill("gitpagelayouts/templates/ocean-light.json");
  await search.getByRole("region", { name: "Files", exact: true }).getByRole("button", { name: "File actions: ocean-light.json", exact: true }).click();
  await page.getByRole("dialog", { name: "File: ocean-light.json", exact: true }).getByRole("button", { name: "Remove", exact: true }).click();
  await confirm(page, "Remove this file?", "Remove");
  await page.getByRole("tab", { name: "Documentation", exact: true }).click();
  await act(page, "Themes", isMobile);
  await themes.getByRole("button", { name: "Edit: Ocean Light", exact: true }).click();
  await expect(themes).toBeHidden();
  await expect(page.getByRole("alert").filter({ hasText: "This part of the documentation no longer exists." })).toBeVisible();
});

/** Whether two boxes of the screen share any point. */
function overlap(one: { x: number; y: number; width: number; height: number }, other: { x: number; y: number; width: number; height: number }): boolean {
  return one.x < other.x + other.width && other.x < one.x + one.width && one.y < other.y + other.height && other.y < one.y + one.height;
}

test("draws a part as it is written, before it is saved, beside the page it is written in", async ({ page, isMobile }) => {
  await openStudio(page);
  const dock = page.getByRole("navigation", { name: "Documentation studio" });
  await act(page, "Header", isMobile);
  const header = page.getByRole("dialog", { name: "Settings of the site: Header", exact: true });
  const written = page.getByRole("banner").getByText("Written live", { exact: true });

  // The editor takes the place of the bar, and what edits another part waits for this one.
  await expect(header).toBeVisible();
  await expect(dock).toBeHidden();
  await expect(contentButton(page, GETTING_STARTED)).toBeHidden();

  // What is written is drawn at once, where the page shows it, with the editor beside it.
  await header.getByRole("textbox", { name: "headerName", exact: true }).fill("Written live");
  await expect(written).toBeVisible();
  const [panel, shown] = [await header.boundingBox(), await written.boundingBox()];
  if (!panel || !shown) throw new Error("The editor or what it wrote is not on the screen.");
  expect(overlap(panel, shown)).toBe(false);
  expect(await overflow(page)).toBeLessThanOrEqual(1);

  // It covers the page when asked, and stands beside it again.
  await header.getByRole("button", { name: "Editor over the whole page", exact: true }).click();
  const screen = page.viewportSize();
  const whole = await header.boundingBox();
  expect(whole && screen ? [Math.round(whole.width), Math.round(whole.height)] : []).toEqual(screen ? [screen.width, screen.height] : [0]);
  await header.getByRole("button", { name: "Show the page beside the editor", exact: true }).click();
  await expect.poll(async () => {
    const beside = await header.boundingBox();
    return beside && screen ? beside.width * beside.height < screen.width * screen.height : false;
  }).toBe(true);

  // Leaving the editor leaves the page as it was saved, with nothing to undo.
  await header.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(header).toBeHidden();
  await expect(written).toBeHidden();
  await expect(dock).toBeVisible();
  await expect(dock.getByRole("button", { name: "Undo", exact: true })).toBeDisabled();
  await expect(contentButton(page, GETTING_STARTED)).toBeVisible();

  // Saving keeps what was drawn.
  await act(page, "Header", isMobile);
  await header.getByRole("textbox", { name: "headerName", exact: true }).fill("Written live");
  await page.keyboard.press("Control+s");
  await expect(header).toBeHidden();
  await expect(written).toBeVisible();
  await expect(dock.getByRole("button", { name: "Undo", exact: true })).toBeEnabled();
});

test("leaves a control out of the header with its switch and gives another its icon, in a list of what the header draws", async ({ page, isMobile }) => {
  await openStudio(page);
  const themeSelector = page.getByRole("banner").getByRole("button", { name: "Theme selector", exact: true });
  await act(page, "Header", isMobile);
  const header = page.getByRole("dialog", { name: "Settings of the site: Header", exact: true });
  const controls = header.getByRole("region", { name: "Buttons and icons", exact: true });
  const json = header.getByRole("textbox", { name: "JSON of this part", exact: true });
  const shown = controls.getByRole("switch", { name: "Show: Theme selector", exact: true });

  // Every control is drawn until its switch is turned off, which the page shows at once.
  await expect(shown).toBeChecked();
  await shown.click();
  await expect(shown).not.toBeChecked();
  await expect(json).toHaveValue(/"headerControls": \{[^}]*"themeSelector": false/);
  // A small screen keeps the controls of the header in its menu.
  if (!isMobile) await expect(themeSelector).toBeHidden();

  // The icon of a control opens every icon there is, one click away.
  await controls.getByRole("button", { name: "Choose an icon: Language selector", exact: true }).click();
  const picker = page.getByRole("dialog", { name: "Choose an icon", exact: true });
  await picker.getByRole("combobox", { name: "Icon family", exact: true }).selectOption("Fi");
  await picker.getByRole("searchbox", { name: "Search the icons", exact: true }).fill("globe");
  await picker.getByRole("button", { name: "FiGlobe", exact: true }).click();
  await expect(picker).toBeHidden();
  await expect(json).toHaveValue(/"languageSelector": \{[^}]*"tag": "FiGlobe"/);
  expect(await overflow(page)).toBeLessThanOrEqual(1);

  await header.getByRole("button", { name: "Save", exact: true }).click();
  await expect(header).toBeHidden();
  if (!isMobile) await expect(themeSelector).toBeHidden();

  // The list says what was saved, and undoing brings the control back.
  await act(page, "Header", isMobile);
  await expect(shown).not.toBeChecked();
  await header.getByRole("button", { name: "Cancel", exact: true }).click();
  await act(page, "Undo", isMobile);
  if (!isMobile) await expect(themeSelector).toBeVisible();
});

test("draws the button of the JSON context in the header until its switch leaves it out", async ({ page, isMobile }) => {
  await openStudio(page);
  const button = page.getByRole("banner").getByRole("button", { name: "JSON context", exact: true });
  // A small screen keeps the controls of the header in its menu.
  if (!isMobile) await expect(button).toBeVisible();
  await act(page, "Header", isMobile);
  const header = page.getByRole("dialog", { name: "Settings of the site: Header", exact: true });
  const controls = header.getByRole("region", { name: "Buttons and icons", exact: true });
  const json = header.getByRole("textbox", { name: "JSON of this part", exact: true });
  const shown = controls.getByRole("switch", { name: "Show: JSON context", exact: true });

  // The button is drawn until its switch is turned off, which the page shows at once, and comes back with it.
  await expect(shown).toBeChecked();
  await expect(controls.getByRole("button", { name: "Choose an icon: JSON context", exact: true })).toBeVisible();
  await shown.click();
  await expect(json).toHaveValue(/"headerControls": \{[^}]*"jsonContext": false/);
  if (!isMobile) await expect(button).toBeHidden();
  await shown.click();
  await expect(json).toHaveValue(/"headerControls": \{[^}]*"jsonContext": true/);
  if (!isMobile) await expect(button).toBeVisible();
  expect(await overflow(page)).toBeLessThanOrEqual(1);
});

test("shows the theme and the container style the site starts with as they are edited", async ({ page, isMobile }) => {
  await page.goto("/create-docs/?theme=aurora-light&modetheme=light&containerMode=classic", { waitUntil: "domcontentloaded" });
  await expect(contentButton(page, GETTING_STARTED)).toBeVisible();
  await act(page, "Appearance", isMobile);
  const look = page.getByRole("dialog", { name: "Settings of the site: Appearance", exact: true });
  const json = look.getByRole("textbox", { name: "JSON of this part", exact: true });
  const saved = await json.inputValue();

  // What the address says of the look wins over the site; what is edited here is shown all the same.
  await json.fill(saved.replace('"defaultMode": "classic"', '"defaultMode": "modern"'));
  await expect(page).toHaveURL(/containerMode=modern/);
  await expect(page.locator('[data-container-mode="modern"]').first()).toBeAttached();

  await json.fill(saved.replace('"defaultTheme": "aurora-dark"', '"defaultTheme": "nord-dark"'));
  await expect(page).toHaveURL(/theme=nord-dark/);
  await expect(page).toHaveURL(/containerMode=classic/);

  // Leaving the editor shows the look the site was saved with.
  await look.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(page).toHaveURL(/theme=aurora-dark/);
  expect(await overflow(page)).toBeLessThanOrEqual(1);
});

test("draws a site that allows one container style in that style alone, with nothing that chooses another, on every screen", async ({ page, isMobile }) => {
  await page.goto("/create-docs/?containerMode=classic", { waitUntil: "domcontentloaded" });
  await expect(contentButton(page, GETTING_STARTED)).toBeVisible();
  // The control is in the header of a wide screen and in the menu of a small one: it is looked for wherever it is.
  const picker = page.getByRole("button", { name: "Container style", exact: true, includeHidden: true });
  const drawnIn = (mode: string): Locator => page.locator(`[data-container-mode="${mode}"]`);
  await expect(picker).toHaveCount(1);

  await act(page, "Appearance", isMobile);
  const look = page.getByRole("dialog", { name: "Settings of the site: Appearance", exact: true });
  const json = look.getByRole("textbox", { name: "JSON of this part", exact: true });
  const allowed = "containerMode › allowedModes";
  await look.getByRole("searchbox", { name: "Filter the fields", exact: true }).fill("allowedModes");

  // The Modern style alone: the page is drawn in it, and nothing offers the other.
  await look.getByRole("button", { name: `Remove item: ${allowed} › classic`, exact: true }).click();
  await expect(json).toHaveValue(/"allowedModes": \[\s*"modern"\s*\]/);
  await expect(drawnIn("modern")).toHaveCount(1);
  await expect(drawnIn("classic")).toHaveCount(0);
  await expect(picker).toHaveCount(0);
  expect(await overflow(page)).toBeLessThanOrEqual(1);

  // Both again: the choice is back, in the style the site starts with.
  await look.getByRole("button", { name: `Add item: ${allowed}`, exact: true }).click();
  await look.getByRole("combobox", { name: `${allowed} › 1`, exact: true }).selectOption("classic");
  await expect(picker).toHaveCount(1);
  await expect(drawnIn("classic")).toHaveCount(1);

  // The Classic style alone, which is saved.
  await look.getByRole("button", { name: `Remove item: ${allowed} › modern`, exact: true }).click();
  await expect(json).toHaveValue(/"allowedModes": \[\s*"classic"\s*\]/);
  await expect(drawnIn("classic")).toHaveCount(1);
  await expect(drawnIn("modern")).toHaveCount(0);
  await expect(picker).toHaveCount(0);
  await look.getByRole("button", { name: "Save", exact: true }).click();
  await expect(look).toBeHidden();

  // An address that names the other style changes nothing of a site that does not allow it.
  await page.goto("/create-docs/?containerMode=modern", { waitUntil: "domcontentloaded" });
  await expect(contentButton(page, GETTING_STARTED)).toBeVisible();
  await expect(drawnIn("classic")).toHaveCount(1);
  await expect(drawnIn("modern")).toHaveCount(0);
  await expect(picker).toHaveCount(0);
  expect(await overflow(page)).toBeLessThanOrEqual(1);
});

test("keeps its open menu down to the end of the window, with what the menu holds above the bar", async ({ page }) => {
  await openStudio(page);
  const dock = page.getByRole("navigation", { name: "Documentation studio" });
  const live = page.getByRole("tabpanel", { name: "Documentation", exact: true });
  // The button of the documentation, not the one of the bar that edits the menu.
  await live.getByRole("button", { name: "Menu", exact: true }).first().click();
  // A wide screen opens the menu as a panel at its side and a small one as a drawer. The page has another panel, the contents of what is read: the menu is the one with the items.
  const menu = live.locator("aside").filter({ has: page.getByRole("button", { name: "Getting Started", exact: true }) }).filter({ visible: true });
  await expect(menu).toBeVisible();

  const fit = await menu.evaluate((panel) => {
    panel.scrollTo(0, panel.scrollHeight);
    const end = panel.lastElementChild?.getBoundingClientRect().bottom ?? Number.NaN;
    return { under: Math.round(innerHeight - panel.getBoundingClientRect().bottom), end: Math.round(end) };
  });
  const bar = await dock.boundingBox();
  if (!bar) throw new Error("The bar of the studio is not on the screen.");
  // A panel that ended above the bar looked cut: the page showed under it.
  expect(fit.under).toBe(0);
  expect(fit.end).toBeLessThanOrEqual(Math.round(bar.y));
});

test("opens an HTML container that shows the page of an address on that address, which the page shows as it is written, on every screen", async ({ page, isMobile }) => {
  const name = "HTML page: External page: HTML example";
  const moved = "https://example.test/console/";
  await page.goto("/create-docs/?menu=en&id=94", { waitUntil: "domcontentloaded" });
  const live = page.getByRole("tabpanel", { name: "Documentation", exact: true });
  const opened = live.getByTestId("html-open-page");
  await expect(contentButton(page, name)).toBeVisible();
  const published = await opened.getAttribute("href");
  if (!published) throw new Error("The page shows no address.");

  // What the container shows is an address: its editor opens on it, and offers no file to write in its place.
  await contentButton(page, name).click();
  const editor = page.getByRole("dialog", { name, exact: true });
  const address = editor.getByRole("textbox", { name: "url › en", exact: true });
  await expect(editor.getByRole("searchbox", { name: "Filter the fields", exact: true })).toHaveValue("url");
  await expect(address).toHaveValue(published);
  await expect(editor.getByRole(isMobile ? "combobox" : "tablist", { name: "Editing", exact: true })).toHaveCount(0);

  // The field is whole on the screen, however narrow, and nothing scrolls sideways.
  const [field, screen] = [await address.boundingBox(), page.viewportSize()];
  if (!field || !screen) throw new Error("The field of the address is not on the screen.");
  expect(field.x).toBeGreaterThanOrEqual(0);
  expect(field.x + field.width).toBeLessThanOrEqual(screen.width);
  expect(await overflow(page)).toBeLessThanOrEqual(1);

  // The page shows the address as it is written, before it is saved.
  await address.clear();
  await address.pressSequentially(moved);
  await expect(address).toHaveValue(moved);
  await expect(opened).toHaveAttribute("href", moved);
  await expect(live.getByTitle("HTML content")).toHaveAttribute("src", moved);

  // Saved, it is what the container opens on again, and the other languages keep theirs.
  await page.keyboard.press("Control+s");
  await expect(editor).toBeHidden();
  await expect(opened).toHaveAttribute("href", moved);
  await contentButton(page, name).click();
  await expect(address).toHaveValue(moved);
  await expect(editor.getByRole("textbox", { name: "url › pt", exact: true })).toHaveValue(published);
});

test("edits, copies, moves, removes and adds a card of a list where the list draws it", async ({ page }) => {
  const name = "Links: Useful links (.json)";
  const titles = page.getByTestId("link-item").getByRole("heading");
  await page.goto("/create-docs/?menu=en&id=110", { waitUntil: "domcontentloaded" });
  await expect(titles).toHaveText(["Repository", "Command line", "Published site", "Introduction guide"]);
  expect(await overflow(page)).toBeLessThanOrEqual(1);

  // Each card has what is done to it: a button for each where there is room, and a list at the center of a small screen.
  await onBar(page, "Move down", "Repository");
  await expect(titles).toHaveText(["Command line", "Repository", "Published site", "Introduction guide"]);
  await onBar(page, "Remove", "Introduction guide");
  await expect(titles).toHaveText(["Command line", "Repository", "Published site"]);
  await onBar(page, "Duplicate below", "Command line");
  await expect(titles).toHaveText(["Command line", "Command line", "Repository", "Published site"]);
  await page.keyboard.press("Control+z");
  await expect(titles).toHaveText(["Command line", "Repository", "Published site"]);

  // The pencil of a card opens the list on that card alone, and the card is drawn as it is written.
  await page.getByRole("button", { name: "Edit: Published site", exact: true }).click();
  const editor = page.getByRole("dialog", { name, exact: true });
  await expect(editor.getByRole("searchbox", { name: "Filter the fields", exact: true })).toHaveValue("Published site");
  // It is written letter by letter: the field stays, though what it says is no longer what the form was opened on.
  const title = editor.getByRole("textbox", { name: "items › 2 › title", exact: true });
  await title.clear();
  await title.pressSequentially("Moved site");
  await expect(title).toHaveValue("Moved site");
  await expect(titles).toHaveText(["Command line", "Repository", "Moved site"]);
  await editor.getByRole("textbox", { name: "items › 2 › url", exact: true }).fill("https://example.test/moved/");
  await expect(page.getByTestId("link-address").last()).toHaveText("example.test/moved/");
  await editor.getByRole("button", { name: "Save", exact: true }).click();
  await expect(editor).toBeHidden();
  await expect(page.getByTestId("link-button").last()).toHaveAttribute("href", "https://example.test/moved/");

  // A new card opens at once to be written, and joins the list once it has an address.
  await page.getByRole("button", { name: "Add item", exact: true }).click();
  await expect(editor.getByRole("searchbox", { name: "Filter the fields", exact: true })).toHaveValue("Item 4");
  await editor.getByRole("textbox", { name: "items › 3 › url", exact: true }).fill("https://example.test/new/");
  await expect(titles).toHaveText(["Command line", "Repository", "Moved site", "Item 4"]);
  await editor.getByRole("button", { name: "Save", exact: true }).click();
  await expect(editor).toBeHidden();
  await expect(titles).toHaveText(["Command line", "Repository", "Moved site", "Item 4"]);
  expect(await overflow(page)).toBeLessThanOrEqual(1);
});

test("does one thing to a card for a double press, and keeps the button of a card that was moved with the keys in use", async ({ page, isMobile }) => {
  const titles = page.getByTestId("link-item").getByRole("heading");
  const editor = page.getByRole("dialog", { name: "Links: Useful links (.json)", exact: true });
  await page.goto("/create-docs/?menu=en&id=110", { waitUntil: "domcontentloaded" });
  await expect(titles).toHaveCount(4);

  // The second press lands on the card that took the place of the first, or on the page the list of a small screen was open over: neither answers it.
  await (await barButton(page, "Remove", "Command line")).dblclick();
  await expect(titles).toHaveText(["Repository", "Published site", "Introduction guide"]);
  await expect(editor).toBeHidden();

  // Where a card has the buttons on it, the same key moves the same card again.
  if (!isMobile) {
    await page.getByRole("button", { name: "Move up: Introduction guide", exact: true }).focus();
    await page.keyboard.press("Enter");
    await expect(titles).toHaveText(["Repository", "Introduction guide", "Published site"]);
    await page.keyboard.press("Enter");
    await expect(titles).toHaveText(["Introduction guide", "Repository", "Published site"]);
  }

  // The button that adds one leaves the screen for the editor of what it added, so a double press adds one as well.
  const asked = editor.getByRole("searchbox", { name: "Filter the fields", exact: true });
  await page.getByRole("button", { name: "Add item", exact: true }).dblclick();
  await expect(asked).toHaveValue("Item 4");
  await editor.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(editor).toBeHidden();
  await page.getByRole("button", { name: "Add item", exact: true }).click();
  await expect(asked).toHaveValue("Item 5");
});

test("changes the files to download the same way, and leaves a list that is not JSON to be edited as the file it is", async ({ page }) => {
  const titles = page.getByTestId("download-item").getByRole("heading");
  await page.goto("/create-docs/?menu=en&id=90", { waitUntil: "domcontentloaded" });
  await expect(titles).toHaveText(["First steps", "First configuration", "Download icon", "Starter kit"]);
  await onBar(page, "Remove", "First configuration");
  await expect(titles).toHaveText(["First steps", "Download icon", "Starter kit"]);
  await expect(done(page, "Removed.")).toBeVisible();
  expect(await overflow(page)).toBeLessThanOrEqual(1);

  await page.goto("/create-docs/?menu=en&id=111", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("button", { name: "Edit: Repository", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Actions: Repository", exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Add item", exact: true })).toHaveCount(0);
});

test("keeps a diagram and a program that are edited where they are drawn", async ({ page }) => {
  // The first diagram has a file of its own and the second is written inside the script that configures it; the program is named by a configuration.
  for (const { id, edit, source, line } of [
    { id: 70, edit: "mmd-edit", source: page.getByTestId("mmd-editor").locator("textarea"), line: "%% Kept by the studio" },
    { id: 72, edit: "mmd-edit", source: page.getByTestId("mmd-editor").locator("textarea"), line: "%% Kept by the studio" },
    { id: 80, edit: "code-edit", source: page.getByTestId("code-source"), line: "// Kept by the studio" },
  ]) {
    await page.goto(`/create-docs/?menu=en&id=${id}`, { waitUntil: "domcontentloaded" });
    await page.getByTestId(edit).click();
    const written = `${(await source.inputValue()).trimEnd()}\n${line}\n`;
    await source.fill(written);
    await page.getByTestId(edit).click();
    await expect(done(page, "Saved.")).toBeVisible();

    // It is a step like any other, and what the documentation has on the next visit.
    await page.keyboard.press("Control+z");
    await page.getByTestId(edit).click();
    await expect(source).not.toHaveValue(written);
    await page.getByTestId(edit).click();
    await page.keyboard.press("Control+y");
    await expect(done(page, "Redone.")).toBeVisible();
    await expect(page.getByTestId(edit)).toBeVisible();
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.getByTestId(edit).click();
    await expect(source).toHaveValue(written);
  }
});

test("removes a row of the menu by its bin, and a whole menu by the bin of its heading, with what only they opened", async ({ page }) => {
  await openStudio(page);
  const live = page.getByRole("tabpanel", { name: "Documentation", exact: true });
  await live.getByRole("button", { name: "Menu", exact: true }).first().click();
  const bin = (title: string): Locator => page.getByRole("button", { name: `Remove: ${title}`, exact: true });

  // The question says which row it is about, at the center of every screen; cancelled, nothing changes.
  await bin("Useful links (.xml)").click();
  const question = page.getByRole("dialog").filter({ hasText: "Remove “Useful links (.xml)”?" });
  await expect(question).toBeVisible();
  await expectCentered(page, question);
  await question.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(bin("Useful links (.xml)")).toBeVisible();
  await bin("Useful links (.xml)").click();
  await confirm(page, "Remove “Useful links (.xml)”?", "Remove");
  await expect(bin("Useful links (.xml)")).toHaveCount(0);
  await expect(bin("Useful links (.json)")).toBeVisible();

  await bin("Links").click();
  await confirm(page, "Remove “Links”?", "Remove");
  await expect(bin("Links")).toHaveCount(0);
  await expect(bin("Useful links (.json)")).toHaveCount(0);
  expect(await overflow(page)).toBeLessThanOrEqual(1);

  // Undo brings back the menu, and the containers with their files.
  await page.keyboard.press("Control+z");
  await page.keyboard.press("Control+z");
  await expect(bin("Useful links (.xml)")).toBeVisible();
  await page.goto("/create-docs/?menu=en&id=113", { waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("link-item")).toHaveCount(4);
});

test("opens what a container shows where it is pressed, and draws what is typed there, until editing by a press is turned off", async ({ page, isMobile }) => {
  await openStudio(page);
  const live = page.getByRole("tabpanel", { name: "Documentation", exact: true });
  const editor = page.getByRole("dialog", { name: GETTING_STARTED, exact: true });
  const text = editor.getByRole("textbox", { name: "Text", exact: true });
  const heading = live.getByRole("heading", { name: "Read and publish", exact: true });

  // It is pressed low in the window, where the editor opens over it: the page goes up for what is written to be seen as it is written.
  await heading.evaluate(element => window.scrollBy(0, element.getBoundingClientRect().top - window.innerHeight * 0.7));
  await heading.click();
  await expect(text).toBeFocused();
  const [pressed, sheet, header] = [await heading.boundingBox(), await editor.boundingBox(), await live.getByRole("banner").boundingBox()];
  if (!pressed || !sheet || !header) throw new Error("The page or the editor has no place on the screen.");
  expect(pressed.y).toBeGreaterThanOrEqual(header.y + header.height);
  expect(pressed.y + pressed.height).toBeLessThanOrEqual(sheet.y);

  // The text opens where it was pressed, ready to be written from there.
  const before = await text.evaluate((field: HTMLTextAreaElement) => field.value.slice(field.value.lastIndexOf("\n", field.selectionStart - 1) + 1).split("\n")[0]);
  expect(before).toBe("## Read and publish");
  await page.keyboard.press("End");
  await page.keyboard.type(" anywhere");
  await expect(live.getByRole("heading", { name: "Read and publish anywhere", exact: true })).toBeVisible();
  expect(await overflow(page)).toBeLessThanOrEqual(1);
  await editor.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(heading).toBeVisible();

  // A link of the text is pressed like the rest of it: it is not followed.
  const link = live.locator("article a[href]").first();
  const address = page.url();
  await link.click();
  await expect(editor).toBeVisible();
  expect(page.url()).toBe(address);
  await editor.getByRole("button", { name: "Cancel", exact: true }).click();

  // Turned off, a press is the reader's again.
  await act(page, "Edit by click", isMobile);
  await heading.click();
  await expect(editor).toBeHidden();
  await act(page, "Edit by click", isMobile);
  await heading.click();
  await expect(editor).toBeVisible();
});
