import { describe, expect, it } from "vitest";
import { loadDownloadsDocument, resolveDownloadPath } from "@/entities/docs/lib/downloads/load-downloads-document";
import { DEFAULT_DOWNLOAD_BUTTON, MAX_DOWNLOAD_ITEMS, parseDownloadsConfig, resolveDownloadColumns } from "@/entities/docs/lib/downloads/parse-downloads-config";

const FOLDER = "docs/en/downloads";
const resolveUrl = (path: string) => (/^https?:/.test(path) ? path : `https://files.example.com/${path}`);

function reader(files: Record<string, string>) {
  return async (path: string) => files[path] ?? null;
}

function load(name: string, text: string) {
  return loadDownloadsDocument(`${FOLDER}/${name}`, reader({ [`${FOLDER}/${name}`]: text }), resolveUrl);
}

describe("downloads configuration", () => {
  it("reads the title, the description, the columns and every file with the default button", () => {
    const config = parseDownloadsConfig({
      title: " Files ",
      description: "Everything to start",
      columns: 3,
      items: [{ title: "Guide", description: "The manual", size: "2 MB", file: "guide.pdf" }, { url: "https://example.com/a.zip", fileName: "tools.zip" }],
    });

    expect(config).toEqual({
      title: "Files",
      description: "Everything to start",
      columns: 3,
      pageSize: 4,
      issues: [],
      items: [
        { title: "Guide", description: "The manual", size: "2 MB", file: "guide.pdf", button: DEFAULT_DOWNLOAD_BUTTON },
        { url: "https://example.com/a.zip", fileName: "tools.zip", button: DEFAULT_DOWNLOAD_BUTTON },
      ],
    });
  });

  it("gives every file the button of the configuration, changed by what the file sets", () => {
    const config = parseDownloadsConfig({
      button: { label: "Get it", icon: "FiArrowDown", width: "auto", css: "color: red;" },
      items: [{ file: "a.txt" }, { file: "b.txt", button: { label: "Save", iconVisible: false, darkCss: "color: white;", lightCss: "color: black;" } }],
    });

    expect(config.issues).toEqual([]);
    expect(config.items[0].button).toEqual({ label: "Get it", icon: "FiArrowDown", iconVisible: true, width: "auto", css: "color: red;" });
    expect(config.items[1].button).toEqual({ label: "Save", icon: "FiArrowDown", iconVisible: false, width: "auto", css: "color: red;", darkCss: "color: white;", lightCss: "color: black;" });
  });

  it("tells every problem and keeps what is valid", () => {
    const config = parseDownloadsConfig({
      title: 4,
      columns: 9,
      pageSize: 0,
      button: { width: "huge", iconVisible: "yes", label: 1 },
      items: ["x", {}, { file: "a.txt", url: "https://example.com/a.txt" }, { file: "ok.txt", title: 2, button: 5 }],
    });

    expect(config.columns).toBeUndefined();
    expect(config.pageSize).toBe(4);
    expect(config.items).toEqual([{ file: "ok.txt", button: DEFAULT_DOWNLOAD_BUTTON }]);
    expect(config.issues).toEqual([
      '"button.iconVisible" must be true or false',
      '"button.width" must be one of auto, full',
      '"button.label" must be text',
      '"columns" must be a whole number from 1 to 4',
      '"pageSize" must be a whole number from 1 to 100',
      '"items[0]" must be an object',
      '"items[1]" must name its file as "file" or as "url", one of the two',
      '"items[2]" must name its file as "file" or as "url", one of the two',
      '"items[3].button" must be an object',
      '"items[3].title" must be text',
      '"title" must be text',
    ]);
  });

  it("asks for the list of files and for an object", () => {
    expect(parseDownloadsConfig({}).issues).toEqual(['"items" is required: the list of the files to download']);
    expect(parseDownloadsConfig({ items: "a.txt" }).issues).toEqual(['"items" must be a list']);
    expect(parseDownloadsConfig([]).issues).toEqual(["the configuration must be an object"]);
  });

  it("keeps the first files of a list that is too long", () => {
    const config = parseDownloadsConfig({ items: Array.from({ length: MAX_DOWNLOAD_ITEMS + 2 }, (_, index) => ({ file: `f${index}.txt` })) });
    expect(config.items).toHaveLength(MAX_DOWNLOAD_ITEMS);
    expect(config.issues).toEqual([`"items" keeps its first ${MAX_DOWNLOAD_ITEMS} files`]);
  });
});

describe("columns for a number of files", () => {
  it.each([[0, 1], [1, 1], [2, 2], [3, 2], [4, 2], [5, 3], [8, 3], [9, 3], [10, 4], [16, 4], [40, 4]])("%i files take %i columns", (files, columns) => {
    expect(resolveDownloadColumns(files)).toBe(columns);
  });

  it("lets the number of files decide when the configuration does not say, and obeys it when it does", async () => {
    const files = (count: number) => Array.from({ length: count }, (_, index) => ({ file: `f${index}.txt` }));
    expect((await load("downloads.json", JSON.stringify({ items: files(3) }))).columns).toBe(2);
    expect((await load("downloads.json", JSON.stringify({ items: files(9) }))).columns).toBe(3);
    expect((await load("downloads.json", JSON.stringify({ items: files(9), columns: 1, pageSize: 6 }))).columns).toBe(1);
    expect((await load("downloads.json", JSON.stringify({ items: files(9), columns: 1, pageSize: 6 }))).pageSize).toBe(6);
    // A file that is refused does not count.
    expect((await load("downloads.json", JSON.stringify({ items: [...files(4), { file: "../x" }] }))).columns).toBe(2);
  });
});

describe("path of a file to download", () => {
  it("resolves the file against the folder of the configuration, subfolders included", () => {
    expect(resolveDownloadPath(`${FOLDER}/downloads.json`, "guide.pdf")).toBe(`${FOLDER}/guide.pdf`);
    expect(resolveDownloadPath(`${FOLDER}/downloads.json`, "./files/tools.zip")).toBe(`${FOLDER}/files/tools.zip`);
    expect(resolveDownloadPath("downloads.json", "a.txt")).toBe("a.txt");
  });

  it.each(["../secret.txt", "/etc/passwd", "a//b.txt", "javascript:alert(1)", "files/../../x.txt", "C:\\x.txt"])("refuses %s", (file) => {
    expect(resolveDownloadPath(`${FOLDER}/downloads.json`, file)).toBeUndefined();
  });
});

describe("downloads document", () => {
  it("loads a JSON configuration with files of any format and their addresses", async () => {
    const document = await load("downloads.json", JSON.stringify({
      title: "Files",
      columns: 4,
      items: [
        { title: "Notes", file: "notes.txt" },
        { title: "Archive", file: "files/project.zip", fileName: "my project.zip", size: "1 MB" },
        { title: "Picture", file: "logo.png" },
        { title: "Elsewhere", url: "https://example.com/dist/app.rar?version=2" },
      ],
    }));

    expect(document.issues).toEqual([]);
    expect(document).toMatchObject({ title: "Files", columns: 4 });
    expect(document.items.map(({ url, fileName }) => ({ url, fileName }))).toEqual([
      { url: `https://files.example.com/${FOLDER}/notes.txt`, fileName: "notes.txt" },
      { url: `https://files.example.com/${FOLDER}/files/project.zip`, fileName: "my project.zip" },
      { url: `https://files.example.com/${FOLDER}/logo.png`, fileName: "logo.png" },
      { url: "https://example.com/dist/app.rar?version=2", fileName: "app.rar" },
    ]);
    expect(document.items[1].size).toBe("1 MB");
  });

  it("loads the same configuration written in XML", async () => {
    const document = await load("downloads.xml", `<?xml version="1.0"?>
<downloads title="Files" columns="1" pageSize="2">
  <description>Everything to start</description>
  <button label="Get it" width="auto" iconVisible="false"><css>color: red;</css></button>
  <item file="notes.txt"><title>Notes</title><size>1 KB</size></item>
  <item url="https://example.com/a.zip" fileName="tools.zip">
    <description>The tools</description>
    <button label="Save" icon="FiSave" iconVisible="true"/>
  </item>
</downloads>`);

    expect(document.issues).toEqual([]);
    expect(document).toMatchObject({ title: "Files", description: "Everything to start", columns: 1, pageSize: 2 });
    expect(document.items).toEqual([
      { url: `https://files.example.com/${FOLDER}/notes.txt`, fileName: "notes.txt", title: "Notes", size: "1 KB", button: { label: "Get it", width: "auto", iconVisible: false, css: "color: red;" } },
      { url: "https://example.com/a.zip", fileName: "tools.zip", description: "The tools", button: { label: "Save", icon: "FiSave", width: "auto", iconVisible: true, css: "color: red;" } },
    ]);
  });

  it.each(["downloads.config.js", "downloads.config.ts"])("loads the configuration written as %s", async (name) => {
    const document = await load(name, 'export default { title: "Files", items: [{ title: "Notes", file: "notes.txt" }] };');
    expect(document.issues).toEqual([]);
    expect(document.items).toHaveLength(1);
    expect(document.items[0]).toMatchObject({ title: "Notes", fileName: "notes.txt" });
  });

  it("leaves out a file outside the folder or with an address that is not of the web, and says so", async () => {
    const document = await load("downloads.json", JSON.stringify({
      items: [{ file: "../other/secret.txt" }, { url: "ftp://example.com/a.zip" }, { url: "javascript:alert(1)" }, { file: "ok.txt", fileName: "../../evil.txt" }],
    }));

    expect(document.items).toEqual([{ url: `https://files.example.com/${FOLDER}/ok.txt`, fileName: "evil.txt", button: DEFAULT_DOWNLOAD_BUTTON }]);
    expect(document.issues).toEqual([
      'downloads.json: "items[0].file" must name a file in the folder of the configuration or a web address',
      'downloads.json: "items[1].url" must be an http or https address',
      'downloads.json: "items[2].url" must be an http or https address',
    ]);
  });

  it("says when the address of a file cannot be resolved", async () => {
    const document = await loadDownloadsDocument(`${FOLDER}/downloads.json`, reader({ [`${FOLDER}/downloads.json`]: '{"items":[{"file":"a.txt"}]}' }), () => "");
    expect(document.items).toEqual([]);
    expect(document.issues).toHaveLength(1);
  });

  it.each([
    ["downloads.txt", 'title = Files\ncolumns = 4\nbutton.label = Get\nitems = [{"title": "Notes", "file": "notes.txt"}, {"url": "https://example.com/app.zip"}]'],
    ["downloads.ini", 'title = Files\ncolumns = 4\nitems = [{"title": "Notes", "file": "notes.txt"}, {"url": "https://example.com/app.zip"}]\n\n[button]\nlabel = Get'],
  ])("loads the same configuration written as %s", async (name, text) => {
    const document = await load(name, text);

    expect(document.issues).toEqual([]);
    expect(document).toMatchObject({ title: "Files", columns: 4 });
    expect(document.items.map(({ url, fileName, button }) => [url, fileName, button.label])).toEqual([
      [`https://files.example.com/${FOLDER}/notes.txt`, "notes.txt", "Get"],
      ["https://example.com/app.zip", "app.zip", "Get"],
    ]);
  });

  it("joins the files a configuration names in extends, whose paths start at the folder of the configuration", async () => {
    const document = await loadDownloadsDocument(`${FOLDER}/downloads.json`, reader({
      [`${FOLDER}/downloads.json`]: JSON.stringify({ extends: ["shared/button.ini", "shared/more.xml"], title: "Files", items: [{ file: "own.zip" }] }),
      [`${FOLDER}/shared/button.ini`]: "columns = 3\n[button]\nlabel = Get",
      [`${FOLDER}/shared/more.xml`]: '<downloads><item file="guide.pdf"><title>Guide</title></item></downloads>',
    }), resolveUrl);

    expect(document.issues).toEqual([]);
    expect(document).toMatchObject({ title: "Files", columns: 3 });
    expect(document.items.map(({ url, title, button }) => [url, title, button.label])).toEqual([
      [`https://files.example.com/${FOLDER}/guide.pdf`, "Guide", "Get"],
      [`https://files.example.com/${FOLDER}/own.zip`, undefined, "Get"],
    ]);
  });

  it("tells the problem of a file that is not a configuration, cannot be read or cannot be parsed", async () => {
    expect((await load("downloads.md", "x")).issues).toEqual([`"${FOLDER}/downloads.md" must be a configuration (.json, .xml, .txt, .ini, .config.js, .config.ts)`]);
    expect((await load("downloads.txt", "x")).issues).toEqual(['downloads.txt: line 1: expected "key = value"']);
    expect((await loadDownloadsDocument(`${FOLDER}/missing.json`, reader({}), resolveUrl)).issues).toEqual([`the file "${FOLDER}/missing.json" could not be read`]);
    const broken = await load("downloads.json", "{ not json");
    expect(broken.items).toEqual([]);
    expect(broken.issues[0]).toMatch(/^downloads\.json: /);
  });
});
