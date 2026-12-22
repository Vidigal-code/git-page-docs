import { describe, expect, it } from "vitest";
import { loadMemoryDocsData } from "@/entities/docs/api/load-memory-docs-data";
import { addSequencePage, duplicateBlock, duplicateSequencePage, moveBlock, pageBlocks, positionIn, removeBlock, removeWithPages, sequenceOf } from "@/page-slices/create-docs/model/arrangement";
import { COMPOSED_PAGE, addContainer, listComposedPages } from "@/page-slices/create-docs/model/containers";
import { StudioError, format, isJsonObject, readConfig, root, textsOf, type JsonObject, type JsonValue, type Project } from "@/page-slices/create-docs/model/project";
import { LANGUAGES, VERSION_FOLDER, blank, official, versionOf, withVersion } from "./create-docs-fixtures";

const LAYOUTS = { layoutsConfig: { layouts: [] }, themes: {} };
const load = (files: Project) => loadMemoryDocsData({ readFile: path => (typeof files[path] === "string" ? files[path] : null), layouts: LAYOUTS });
const routes = (files: Project, key: string): JsonObject[] => (versionOf(files)[key] ?? []) as JsonObject[];
const menu = (files: Project): JsonObject[] => routes(files, "menusHeaderMd");

/** A page made of a text and a video, in that order. */
function composed(): { files: Project; page: number; text: number; video: number } {
  let files = blank();
  const text = addContainer(files, { type: "md", title: "Text", languages: LANGUAGES });
  const video = addContainer(text.files, { type: "video", title: "Film", languages: LANGUAGES });
  const page = addContainer(video.files, { type: COMPOSED_PAGE, title: "Both", languages: LANGUAGES });
  files = withVersion(page.files, (config) => {
    (config.pages as JsonObject[])[0].blocks = [{ id: "block-1", type: "md", routeId: text.id }, { id: "block-2", type: "video", routeId: video.id }];
  });
  return { files, page: page.id, text: text.id, video: video.id };
}

/** A page of one id that shows a text and a video. */
function shared(): Project {
  return withVersion(official(), (config) => {
    config.routesVideo = [{ id: 1, title: { en: "Film" }, video: { videoType: { en: "youtube" }, pathVideo: { en: "" } } }];
  });
}

describe("what a page shows, in order", () => {
  it("is the container of the route, for a page of its own", () => {
    expect(pageBlocks(official(), 1)).toEqual({ isComposed: false, blocks: [{ type: "md", id: 1 }] });
    expect(pageBlocks(official(), 77)).toEqual({ isComposed: false, blocks: [] });
  });

  it("is every type that shares the id, in the order the site draws them", () => {
    expect(pageBlocks(shared(), 1).blocks).toEqual([{ type: "md", id: 1 }, { type: "video", id: 1 }]);
    const videoFirst = withVersion(shared(), (config) => {
      (config.routesVideo as JsonObject[])[0].hierarchyPage = { video: 0, md: 1 };
    });
    expect(pageBlocks(videoFirst, 1).blocks).toEqual([{ type: "video", id: 1 }, { type: "md", id: 1 }]);
  });

  it("is the blocks of a page made of several containers", () => {
    const { files, page, text, video } = composed();
    expect(pageBlocks(files, page)).toEqual({
      isComposed: true,
      blocks: [{ type: "md", id: text, name: "block-1" }, { type: "video", id: video, name: "block-2" }],
    });
  });

  it("finds a container the site drew: by its name in a page made of several, or else by its type", () => {
    const { files, page } = composed();
    expect(positionIn(pageBlocks(files, page), { type: "video", name: "block-2" })).toBe(1);
    expect(positionIn(pageBlocks(files, page), { type: "video", name: "block-9" })).toBe(-1);
    expect(positionIn(pageBlocks(shared(), 1), { type: "video" })).toBe(1);
    expect(positionIn(pageBlocks(shared(), 1), { type: "pdf" })).toBe(-1);
  });

  it("leaves out what the site does not draw: a PDF where the site turns them off, a block it cannot show", () => {
    const withPdf = withVersion(shared(), (config) => {
      config.routesPdf = [{ id: 1, title: { en: "Paper" }, pdf: { pathPdf: { en: "" } } }];
    });
    expect(pageBlocks(withPdf, 1).blocks.map(block => block.type)).toEqual(["md", "video", "pdf"]);
    const main = readConfig(withPdf, root);
    const turnedOff: Project = { ...withPdf, [root]: format({ ...main, site: { ...(main.site as JsonObject), pdf: { enabled: false } } }) };
    expect(pageBlocks(turnedOff, 1).blocks.map(block => block.type)).toEqual(["md", "video"]);

    const { files, page, text } = composed();
    const broken = withVersion(files, (config) => {
      const [first] = config.pages as JsonObject[];
      first.blocks = [{ id: "", type: "md", routeId: text }, ...(first.blocks as JsonObject[]), "nothing"];
    });
    expect(pageBlocks(broken, page).blocks.map(block => block.name)).toEqual(["block-1", "block-2"]);
    // What cannot be shown stays where it is while what is shown changes places.
    const entries = (versionOf(moveBlock(broken, page, { from: 0, to: 1 })).pages as JsonObject[])[0].blocks as JsonValue[];
    expect(entries.map(entry => (isJsonObject(entry) ? entry.id : entry))).toEqual(["", "block-2", "block-1", "nothing"]);
  });
});

describe("moving a container in its page", () => {
  it("changes the order of the blocks of a page made of several", () => {
    const { files, page, text, video } = composed();
    const moved = moveBlock(files, page, { from: 0, to: 1 });
    expect(pageBlocks(moved, page).blocks).toEqual([{ type: "video", id: video, name: "block-2" }, { type: "md", id: text, name: "block-1" }]);
    expect(listComposedPages(moved)[0].blocks).toHaveLength(2);
  });

  it("orders the types of a page of one id, as the site reads it", async () => {
    const moved = moveBlock(shared(), 1, { from: 1, to: 0 });
    expect(pageBlocks(moved, 1).blocks).toEqual([{ type: "video", id: 1 }, { type: "md", id: 1 }]);
    const order = routes(moved, "routesMd")[0].hierarchyPage as JsonObject;
    expect(order).toEqual(routes(moved, "routesVideo")[0].hierarchyPage);
    expect(order.video).toBe(0);
    expect(order.md).toBe(1);
    // Every type has its place, so the site needs no other order to draw the page.
    expect(Object.keys(order)).toHaveLength(11);
    expect((await load(moved))?.pages.find(page => page.id === 1)).toBeDefined();
  });

  it("leaves the page as it is when there is nowhere to go", () => {
    const { files, page } = composed();
    expect(moveBlock(files, page, { from: 0, to: -1 })).toEqual(files);
    expect(moveBlock(files, page, { from: 1, to: 2 })).toEqual(files);
  });
});

describe("duplicating a container below itself", () => {
  it("adds a copy as the next block of a page made of several, with files of its own", () => {
    const { files, page, text, video } = composed();
    const copied = duplicateBlock(files, { pageId: page, position: 0 });
    expect(copied.id).toBe(page);
    const { blocks } = pageBlocks(copied.files, page);
    expect(blocks).toHaveLength(3);
    expect(blocks[0]).toEqual({ type: "md", id: text, name: "block-1" });
    expect(blocks[2]).toEqual({ type: "video", id: video, name: "block-2" });
    const copy = routes(copied.files, "routesMd").find(route => route.id === blocks[1].id);
    expect(blocks[1].type).toBe("md");
    expect(copy?.id).not.toBe(text);
    expect(textsOf(copy?.title).en).toBe("Text (2)");
    const original = routes(copied.files, "routesMd").find(route => route.id === text);
    for (const language of LANGUAGES) {
      const from = textsOf(original?.path)[language];
      const to = textsOf(copy?.path)[language];
      expect(to).not.toBe(from);
      expect(copied.files[to]).toBe(copied.files[from]);
    }
    // The blocks of a page are named apart.
    const names = (versionOf(copied.files).pages as JsonObject[])[0].blocks as JsonObject[];
    expect(new Set(names.map(block => block.id)).size).toBe(3);
  });

  it("makes a page of the container and its copy, which the menu then opens, for a page of its own", async () => {
    const copied = duplicateBlock(official(), { pageId: 1, position: 0 });
    const [page] = listComposedPages(copied.files);
    expect(copied.id).toBe(page.id);
    expect(page.blocks.map(block => block.type)).toEqual(["md", "md"]);
    expect(page.blocks[0].id).toBe(1);
    expect(menu(copied.files)[0].en).toEqual({ title: "Old", pathClick: `page:${page.id}` });
    expect(copied.files[`${VERSION_FOLDER}en/md/old.md`]).toBe("# Old");
    const copy = routes(copied.files, "routesMd").find(route => route.id === page.blocks[1].id);
    expect(copied.files[textsOf(copy?.path).en]).toBe("# Old");
    const drawn = (await load(copied.files))?.pages.find(candidate => candidate.id === page.id);
    expect(drawn?.blocks).toHaveLength(2);
  });

  it("counts on when a copy is copied", () => {
    const once = duplicateBlock(official(), { pageId: 1, position: 0 });
    const twice = duplicateBlock(once.files, { pageId: once.id, position: 1 });
    const { blocks } = pageBlocks(twice.files, twice.id);
    expect(blocks).toHaveLength(3);
    const titles = blocks.map(block => textsOf(routes(twice.files, "routesMd").find(route => route.id === block.id)?.title).en);
    expect(titles).toEqual(["Old", "Old (2)", "Old (3)"]);
  });

  it("copies a container that shows no file with what it plays", () => {
    const { files, page, video } = composed();
    const copied = duplicateBlock(files, { pageId: page, position: 1 });
    const { blocks } = pageBlocks(copied.files, page);
    const copy = routes(copied.files, "routesVideo").find(route => route.id === blocks[2].id);
    expect(copy?.video).toEqual(routes(copied.files, "routesVideo").find(route => route.id === video)?.video);
  });

  it("refuses a place the page does not have", () => {
    expect(() => duplicateBlock(official(), { pageId: 1, position: 4 })).toThrow("no longer exists");
  });
});

describe("removing a container from its page", () => {
  it("takes a block out of a page made of several, with the route nothing else shows or opens", () => {
    const { files, page } = composed();
    const copied = duplicateBlock(files, { pageId: page, position: 0 });
    const copyId = pageBlocks(copied.files, page).blocks[1].id;
    const copyPath = textsOf(routes(copied.files, "routesMd").find(route => route.id === copyId)?.path).en;
    const removed = removeBlock(copied.files, { pageId: page, position: 1 });
    expect(pageBlocks(removed, page).blocks).toHaveLength(2);
    expect(routes(removed, "routesMd").some(route => route.id === copyId)).toBe(false);
    expect(Object.hasOwn(removed, copyPath)).toBe(false);
  });

  it("keeps a route the menu still opens, or another block still shows", () => {
    const { files, page, text } = composed();
    // The text has a menu item of its own: out of the page, it is still a page.
    const removed = removeBlock(files, { pageId: page, position: 0 });
    expect(pageBlocks(removed, page).blocks).toHaveLength(1);
    expect(routes(removed, "routesMd").some(route => route.id === text)).toBe(true);

    const twice = withVersion(files, (config) => {
      const [first] = config.pages as JsonObject[];
      first.blocks = [...(first.blocks as JsonObject[]), { id: "block-3", type: "md", routeId: text }];
    });
    const once = removeBlock(twice, { pageId: page, position: 2 });
    expect(pageBlocks(once, page).blocks).toHaveLength(2);
    expect(routes(once, "routesMd").some(route => route.id === text)).toBe(true);
  });

  it("removes the container of a page of its own, with what opens it", () => {
    const removed = removeBlock(official(), { pageId: 1, position: 0 });
    expect(routes(removed, "routesMd")).toEqual([]);
    expect(menu(removed)).toEqual([]);
  });
});

describe("a sequence of pages in one container", () => {
  it("adds a page the container shows after itself, one at a time", async () => {
    const added = addSequencePage(official(), { type: "md", id: 1 }, "Second");
    const [first, second] = routes(added.files, "routesMd");
    expect(second.id).toBe(added.id);
    expect(first.pagination).toEqual({ items: [{ routeId: 1 }, { routeId: added.id }] });
    expect(textsOf(second.title)).toEqual({ en: "Second", pt: "Second", es: "Second" });
    for (const path of Object.values(textsOf(second.path))) expect(added.files[path]).toBe("# Second\n");
    // The page is reached through the container: no menu item of its own.
    expect(menu(added.files)).toHaveLength(1);
    expect((await load(added.files))?.pages.find(page => page.id === 1)).toBeDefined();
  });

  it("goes on from the pages the container already has", () => {
    const one = addSequencePage(official(), { type: "md", id: 1 }, "Second");
    const two = addSequencePage(one.files, { type: "md", id: 1 }, "Third");
    const pagination = routes(two.files, "routesMd")[0].pagination as JsonObject;
    expect(pagination.items).toEqual([{ routeId: 1 }, { routeId: one.id }, { routeId: two.id }]);
  });

  it("keeps what the container already says of its pages", () => {
    const set = withVersion(official(), (config) => {
      (config.routesMd as JsonObject[])[0].pagination = { replaceDocumentNavigation: true, items: [{ routeId: 1, title: { en: "One" } }] };
    });
    const added = addSequencePage(set, { type: "md", id: 1 }, "Second");
    expect(routes(added.files, "routesMd")[0].pagination).toEqual({ replaceDocumentNavigation: true, items: [{ routeId: 1, title: { en: "One" } }, { routeId: added.id }] });
  });

  it("lists what a container shows one at a time: the pages it was given, or itself alone", () => {
    expect(sequenceOf(official(), { type: "md", id: 1 })).toEqual([{ type: "md", id: 1 }]);
    const second = addSequencePage(official(), { type: "md", id: 1 }, "Second");
    const third = addSequencePage(second.files, { type: "md", id: 1 }, "Third");
    expect(sequenceOf(third.files, { type: "md", id: 1 })).toEqual([{ type: "md", id: 1 }, { type: "md", id: second.id }, { type: "md", id: third.id }]);
    // A page of a sequence shows itself alone, and so does a container that is not there.
    expect(sequenceOf(third.files, { type: "md", id: second.id })).toEqual([{ type: "md", id: second.id }]);
    expect(sequenceOf(third.files, { type: "video", id: 77 })).toEqual([{ type: "video", id: 77 }]);
  });

  it("leaves out of what a container shows a page that is no longer there", () => {
    const listed = withVersion(official(), (config) => {
      (config.routesMd as JsonObject[])[0].pagination = { items: [{ routeId: 404 }, { routeId: 1 }, "not a page"] };
    });
    expect(sequenceOf(listed, { type: "md", id: 1 })).toEqual([{ type: "md", id: 1 }]);
  });

  it("takes a page that is removed out of the pages of its container, which stops paging when it is left alone", async () => {
    const second = addSequencePage(official(), { type: "md", id: 1 }, "Second");
    const third = addSequencePage(second.files, { type: "md", id: 1 }, "Third");
    const pagination = (files: Project): JsonValue | undefined => routes(files, "routesMd")[0].pagination;

    const withoutThird = removeBlock(third.files, { pageId: third.id, position: 0 });
    expect(pagination(withoutThird)).toEqual({ items: [{ routeId: 1 }, { routeId: second.id }] });
    expect(routes(withoutThird, "routesMd").map(route => route.id)).toEqual([1, second.id]);

    // With no other page left, the container is as it was before it was given any.
    const alone = removeBlock(withoutThird, { pageId: second.id, position: 0 });
    expect(pagination(alone)).toBeUndefined();
    expect(routes(alone, "routesMd")).toEqual(routes(official(), "routesMd"));
    expect((await load(alone))?.pages.map(page => page.id)).toEqual([1]);
  });

  it("keeps what a container says of its pages besides the pages themselves", () => {
    const set = withVersion(official(), (config) => {
      (config.routesMd as JsonObject[])[0].pagination = { replaceDocumentNavigation: true };
    });
    const added = addSequencePage(set, { type: "md", id: 1 }, "Second");
    const removed = removeBlock(added.files, { pageId: added.id, position: 0 });
    expect(routes(removed, "routesMd")[0].pagination).toEqual({ replaceDocumentNavigation: true });
  });
});

const FIRST = { type: "md", id: 1 } as const;
const texts = (files: Project): JsonObject[] => routes(files, "routesMd");
const ids = (files: Project): unknown[] => texts(files).map(route => route.id);
const text = (id: number) => ({ type: "md", id }) as const;
/** The files a documentation has that another does not. */
const addedTo = (before: Project, after: Project): string[] => Object.keys(after).filter(path => !Object.hasOwn(before, path));

/** The first page showing itself and two more, one at a time. */
function sequence(): { files: Project; second: number; third: number } {
  const second = addSequencePage(official(), FIRST, "Second");
  const third = addSequencePage(second.files, FIRST, "Third");
  return { files: third.files, second: second.id, third: third.id };
}

describe("a container removed with the pages it showed one at a time", () => {
  it("takes with it the pages only it showed, and their files", () => {
    const { files, second, third } = sequence();
    const written = addedTo(official(), files);
    expect(written).toHaveLength(2 * LANGUAGES.length);

    const left = removeWithPages(files, FIRST);

    expect(ids(left)).toEqual([]);
    expect(written.filter(path => Object.hasOwn(left, path))).toEqual([]);
    expect([second, third].every(id => !ids(left).includes(id))).toBe(true);
  });

  it("keeps a page that a menu item opens, a page made of containers shows or another container pages through", () => {
    const { files, second, third } = sequence();
    const other = addContainer(files, { type: "md", title: "Other", languages: LANGUAGES });
    const both = addContainer(other.files, { type: COMPOSED_PAGE, title: "Both", languages: LANGUAGES });
    const reached = withVersion(both.files, (config) => {
      (config.pages as JsonObject[])[0].blocks = [{ id: "block-1", type: "md", routeId: second }];
      (config.routesMd as JsonObject[]).find(route => route.id === other.id)!.pagination = { items: [{ routeId: other.id }, { routeId: third }] };
    });

    const left = removeWithPages(reached, FIRST);

    expect(ids(left)).toEqual(expect.arrayContaining([second, third, other.id]));
    expect(ids(left)).not.toContain(1);

    const opened = withVersion(files, (config) => {
      (config.menusHeaderMd as JsonObject[]).push({ id: second, en: { title: "Second", pathClick: `page:${second}` } });
    });
    expect(ids(removeWithPages(opened, FIRST))).toEqual([second]);
  });

  it("removes a page of a sequence alone, which the container goes on without", () => {
    const { files, second, third } = sequence();

    const left = removeWithPages(files, text(second));

    expect(ids(left)).toEqual([1, third]);
    expect(sequenceOf(left, FIRST)).toEqual([FIRST, text(third)]);
  });

  it("is not caught by containers that page through each other, or by a page listed twice", () => {
    const { files, second, third } = sequence();
    const looped = withVersion(files, (config) => {
      const list = config.routesMd as JsonObject[];
      list.find(route => route.id === 1)!.pagination = { items: [{ routeId: 1 }, { routeId: second }, { routeId: second }, { routeId: third }] };
      list.find(route => route.id === second)!.pagination = { items: [{ routeId: second }, { routeId: 1 }, { routeId: third }] };
    });

    expect(ids(removeWithPages(looped, FIRST))).toEqual([]);
  });

  it("goes with the block of a page made of containers when nothing else leads to it", () => {
    const written = addContainer(blank(), { type: "md", title: "Text", languages: LANGUAGES });
    const both = addContainer(written.files, { type: COMPOSED_PAGE, title: "Both", languages: LANGUAGES });
    const more = addSequencePage(both.files, text(written.id), "More");
    // Only the page made of containers leads to the text: its own menu item is taken away.
    const composed = withVersion(more.files, (config) => {
      (config.pages as JsonObject[])[0].blocks = [{ id: "block-1", type: "md", routeId: written.id }];
      config.menusHeaderMd = (config.menusHeaderMd as JsonObject[]).filter(item => item.id === both.id);
    });
    expect(ids(composed)).toEqual([written.id, more.id]);

    expect(ids(removeBlock(composed, { pageId: both.id, position: 0 }))).toEqual([]);
  });
});

describe("a page of a sequence copied after itself", () => {
  it("is shown right after the page it copies, under a name and files of its own", () => {
    const { files, second, third } = sequence();
    const edited: Project = { ...files, [textsOf(texts(files).find(route => route.id === second)!.path).en]: "# Second\n\nWhat the page says." };

    const copied = duplicateSequencePage(edited, FIRST, text(second));

    expect(sequenceOf(copied.files, FIRST).map(shown => shown.id)).toEqual([1, second, copied.id, third]);
    const copy = texts(copied.files).find(route => route.id === copied.id)!;
    expect(textsOf(copy.title).en).toBe("Second (2)");
    expect(copied.files[textsOf(copy.path).en]).toBe("# Second\n\nWhat the page says.");
    expect(textsOf(copy.path).en).not.toBe(textsOf(texts(edited).find(route => route.id === second)!.path).en);
    // No menu opens a page of a sequence, and its copy is no exception.
    expect(versionOf(copied.files).menusHeaderMd).toEqual(versionOf(edited).menusHeaderMd);
  });

  it("keeps what the sequence says of its pages, and what it says of the page copied stays with that page", () => {
    const { files, second } = sequence();
    const titled = withVersion(files, (config) => {
      const first = (config.routesMd as JsonObject[]).find(route => route.id === 1)!;
      first.pagination = { placement: "top", items: [{ routeId: 1 }, { routeId: second, title: { en: "Part two" } }] };
    });

    const copied = duplicateSequencePage(titled, FIRST, text(second));

    expect(texts(copied.files).find(route => route.id === 1)!.pagination).toEqual({
      placement: "top",
      items: [{ routeId: 1 }, { routeId: second, title: { en: "Part two" } }, { routeId: copied.id }],
    });
  });

  it("refuses a page the container does not show", () => {
    const { files } = sequence();
    const other = addContainer(files, { type: "md", title: "Other", languages: LANGUAGES });

    expect(() => duplicateSequencePage(other.files, FIRST, text(other.id))).toThrow(StudioError);
    expect(() => duplicateSequencePage(other.files, text(404), text(other.id))).toThrow(StudioError);
  });
});

describe("a container that has no title", () => {
  const untitled = (): Project => withVersion(official(), (config) => {
    config.routesMd = [{ id: 1, path: { en: `${VERSION_FOLDER}en/md/old.md` } }];
  });

  it("is copied to a file named by the count of the copy", () => {
    const copied = duplicateBlock(untitled(), { pageId: 1, position: 0 });
    const [, copy] = pageBlocks(copied.files, copied.id).blocks;
    const path = textsOf(routes(copied.files, "routesMd").find(route => route.id === copy.id)?.path).en;
    expect(path).toBe(`${VERSION_FOLDER}en/md/md-2.md`);
    expect(copied.files[path]).toBe("# Old");
  });

  it("is copied again and again, each copy to a file of its own", () => {
    const once = duplicateBlock(untitled(), { pageId: 1, position: 0 });
    const twice = duplicateBlock(once.files, { pageId: once.id, position: 1 });
    const paths = pageBlocks(twice.files, twice.id).blocks.map(block => textsOf(routes(twice.files, "routesMd").find(route => route.id === block.id)?.path).en);
    expect(paths).toEqual([`${VERSION_FOLDER}en/md/old.md`, `${VERSION_FOLDER}en/md/md-2.md`, `${VERSION_FOLDER}en/md/md-3.md`]);
  });
});

describe("a container whose file is a configuration written as a script", () => {
  it("is copied to a file that is still one", () => {
    const script = `${VERSION_FOLDER}en/downloads/downloads.config.js`;
    const files = withVersion({ ...official(), [script]: "export default { items: [] };" }, (config) => {
      config.routesMd = [];
      config.routesDownloads = [{ id: 1, title: { en: "Files" }, path: { en: script } }];
    });
    const copied = duplicateBlock(files, { pageId: 1, position: 0 });
    const [, copy] = pageBlocks(copied.files, copied.id).blocks;
    const path = textsOf(routes(copied.files, "routesDownloads").find(route => route.id === copy.id)?.path).en;
    expect(path).toBe(`${VERSION_FOLDER}en/downloads/files-2.config.js`);
    expect(copied.files[path]).toBe("export default { items: [] };");
  });
});

describe("a container the site shows no pages of", () => {
  it("is given no page to show after itself", () => {
    const files = withVersion(official(), (config) => {
      config.routesSourceViewer = [{ id: 7, title: { en: "Source" }, sourceViewer: true, sourceViewerPath: "" }];
    });
    expect(() => addSequencePage(files, { type: "source-viewer", id: 7 }, "More")).toThrow("not shown with others");
  });
});
