import { afterEach, describe, expect, it, vi } from "vitest";
import { jsonContextAddress, jsonContextFolderAddresses } from "@/entities/docs/lib/json-context/json-context-address";
import { JSON_CONTEXT_PARAM, JSON_CONTEXT_VIEW_PARAM, queryWithoutJsonContext, requestedJsonContext, requestedJsonContextLanguage, requestedJsonContextView, resolveJsonContextLabels } from "@/features/json-context";
import { readJsonContextFile } from "@/features/json-context/model/read-json-context-file";

const VERSION_CONFIG = "gitpagedocs/docs/versions/0.0.60/config.json";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("where the JSON context of a documentation is fetched from", () => {
  it("is a folder of the site for each language, for the documentation of this site", () => {
    expect(jsonContextFolderAddresses(VERSION_CONFIG, ["en", "pt"], { source: "local" })).toEqual({
      en: "/gitpagedocs/docs/versions/0.0.60/en/jsoncontext/",
      pt: "/gitpagedocs/docs/versions/0.0.60/pt/jsoncontext/",
    });
  });

  it("is under the path the site is served at", () => {
    vi.stubEnv("NEXT_PUBLIC_GITPAGEDOCS_BASE_PATH", "/git-page-docs");

    expect(jsonContextFolderAddresses(VERSION_CONFIG, ["pt"], { source: "local" })).toEqual({ pt: "/git-page-docs/gitpagedocs/docs/versions/0.0.60/pt/jsoncontext/" });
  });

  it("is the repository itself for a documentation that is visited, in the folder it keeps its documentation in", () => {
    const folders = jsonContextFolderAddresses(VERSION_CONFIG, ["pt"], { source: "remote", owner: "Ada", repo: "engine", folders: { docsDir: "manual" } });

    expect(folders.pt).toMatch(/^https:\/\/raw\.githubusercontent\.com\/Ada\/engine\/[^/]+\/manual\/docs\/versions\/0\.0\.60\/pt\/jsoncontext\/$/);
  });

  it("has none without a version, and none for a language that is no folder name", () => {
    expect(jsonContextFolderAddresses(undefined, ["en"], { source: "local" })).toEqual({});
    expect(jsonContextFolderAddresses(VERSION_CONFIG, ["../en", "pt"], { source: "local" })).toEqual({ pt: "/gitpagedocs/docs/versions/0.0.60/pt/jsoncontext/" });
  });

  it("names one file of a language by its name in the folder", () => {
    const folders = { pt: "/gitpagedocs/docs/versions/0.0.60/pt/jsoncontext/" };

    expect(jsonContextAddress(folders, "pt", "contextjsondocs.json")).toBe("/gitpagedocs/docs/versions/0.0.60/pt/jsoncontext/contextjsondocs.json");
  });

  it("names none for a language that has no folder, or for a name that is no safe file name", () => {
    const folders = { pt: "/docs/pt/jsoncontext/" };

    expect(jsonContextAddress(folders, "es", "contextjsondocs.json")).toBeUndefined();
    expect(jsonContextAddress(undefined, "pt", "contextjsondocs.json")).toBeUndefined();
    expect(jsonContextAddress(folders, "pt", "../config.json")).toBeUndefined();
  });
});

describe("the JSON context an address asks for", () => {
  const params = (query: string): URLSearchParams => new URLSearchParams(query);

  it("is the file the address names", () => {
    expect(JSON_CONTEXT_PARAM).toBe("jsoncontext");
    expect(requestedJsonContext(params("menu=pt&id=100&jsoncontext=contextjsondocs.json"), undefined)).toBe("contextjsondocs.json");
    expect(requestedJsonContext(params("jsoncontext=ai-context.v2.json"), { enabled: true })).toBe("ai-context.v2.json");
  });

  it("is none when the address names none", () => {
    expect(requestedJsonContext(params("menu=pt&id=100"), undefined)).toBeUndefined();
    expect(requestedJsonContext(params("jsoncontext="), undefined)).toBeUndefined();
  });

  it.each(["../secrets.json", "a/b.json", "context.txt", "..%2Fconfig.json", "https://example.com/x.json"])("is none for %s, which is no safe file name", (name) => {
    expect(requestedJsonContext(params(`jsoncontext=${encodeURIComponent(name)}`), undefined)).toBeUndefined();
  });

  it("is none in a site that turned the JSON context off", () => {
    expect(requestedJsonContext(params("jsoncontext=contextjsondocs.json"), { enabled: false })).toBeUndefined();
  });

  it("leaves the rest of the address as it is on the way back to the documentation", () => {
    expect(queryWithoutJsonContext(params("theme=nord-dark&menu=pt&id=100&jsoncontext=contextjsondocs.json"))).toBe("?theme=nord-dark&menu=pt&id=100");
    expect(queryWithoutJsonContext(params("jsoncontext=contextjsondocs.json"))).toBe("");
  });
});

describe("how the JSON context an address asks for is shown", () => {
  const params = (query: string): URLSearchParams => new URLSearchParams(query);

  it("is as the site says: the file itself in a site that says nothing", () => {
    expect(requestedJsonContextView(params("jsoncontext=contextjsondocs.json"), undefined)).toBe("file");
    expect(requestedJsonContextView(params("jsoncontext=contextjsondocs.json"), { view: "page" })).toBe("page");
  });

  it("is as the address says, in place of what the site says", () => {
    expect(JSON_CONTEXT_VIEW_PARAM).toBe("jsoncontextview");
    expect(requestedJsonContextView(params("jsoncontext=contextjsondocs.json&jsoncontextview=page"), undefined)).toBe("page");
    expect(requestedJsonContextView(params("jsoncontext=contextjsondocs.json&jsoncontextview=file"), { view: "page" })).toBe("file");
  });

  it.each(["", "raw", "PAGE", "page "])("is as the site says for an address that asks for %j, which is no way of showing it", (asked) => {
    expect(requestedJsonContextView(params(`jsoncontext=contextjsondocs.json&jsoncontextview=${encodeURIComponent(asked)}`), { view: "page" })).toBe("page");
    expect(requestedJsonContextView(params(`jsoncontextview=${encodeURIComponent(asked)}`), undefined)).toBe("file");
  });

  it("is left out of the way back to the documentation, as the file is", () => {
    expect(queryWithoutJsonContext(params("theme=nord-dark&menu=pt&id=100&jsoncontext=contextjsondocs.json&jsoncontextview=page"))).toBe("?theme=nord-dark&menu=pt&id=100");
    expect(queryWithoutJsonContext(params("jsoncontextview=page&jsoncontext=contextjsondocs.json"))).toBe("");
  });
});

describe("reading a JSON context", () => {
  const stored = { format: "gitpagedocs-json-context", formatVersion: 1, language: "pt", version: "1.0.0", menus: [{ title: "Início" }], pages: [{ id: 1 }, { id: 2 }] };
  const answering = (body: string, status = 200): typeof fetch => vi.fn(async () => new Response(body, { status }));

  it("gives the text as it is stored, with what it says of itself", async () => {
    const text = JSON.stringify(stored, null, 2);
    const fetchFile = answering(text);

    const state = await readJsonContextFile("/docs/pt/jsoncontext/contextjsondocs.json", fetchFile);

    expect(state).toEqual({ status: "ready", text, summary: { language: "pt", version: "1.0.0", pages: 2 } });
    expect(fetchFile).toHaveBeenCalledWith("/docs/pt/jsoncontext/contextjsondocs.json", expect.objectContaining({ signal: undefined }));
  });

  it("counts no page in a context that carries none", async () => {
    const { pages: _pages, ...withoutPages } = stored;

    const state = await readJsonContextFile("/x.json", answering(JSON.stringify(withoutPages)));

    expect(state).toMatchObject({ status: "ready", summary: { pages: 0 } });
  });

  it("says the file is missing when the site has none", async () => {
    expect(await readJsonContextFile("/x.json", answering("Not found", 404))).toEqual({ status: "missing" });
  });

  it.each([
    ["a page of the site, answered for an address it does not know", "<!doctype html><html></html>"],
    ["a JSON file of another kind", '{"site":{"name":"Orbit"}}'],
    ["a list", "[1,2]"],
  ])("says the file is missing when what answers is %s", async (_, body) => {
    expect(await readJsonContextFile("/x.json", answering(body))).toEqual({ status: "missing" });
  });

  it("says it failed when the site answers with an error, or does not answer", async () => {
    expect(await readJsonContextFile("/x.json", answering("Server error", 500))).toEqual({ status: "failed" });
    const offline: typeof fetch = async () => {
      throw new TypeError("Failed to fetch");
    };
    expect(await readJsonContextFile("/x.json", offline)).toEqual({ status: "failed" });
  });
});

describe("the words of the JSON context view", () => {
  const langmenu = { pt: { jsonContextTitle: "Contexto JSON", jsonContextCopy: "Copiar JSON" }, en: { jsonContextTitle: "JSON context", jsonContextCopy: "Copy JSON" } };

  it("are the ones of the language being read", () => {
    expect(resolveJsonContextLabels(langmenu, "pt")).toMatchObject({ title: "Contexto JSON", copy: "Copiar JSON" });
  });

  it("fall back to English, then to the ones the view ships with", () => {
    const labels = resolveJsonContextLabels(langmenu, "es");

    expect(labels.title).toBe("JSON context");
    expect(labels.download).toBe("Download JSON");
    expect(Object.values(labels).every((label) => label.length > 0)).toBe(true);
  });
});

const AVAILABLE = ["en", "pt", "es"];
const languageOf = (query: string, reading = "en"): string => requestedJsonContextLanguage(new URLSearchParams(query), AVAILABLE, reading);

describe("the language of the JSON context an address asks for", () => {
  it("is the one the address names", () => {
    expect(languageOf("lang=pt&jsoncontext=a.json")).toBe("pt");
  });

  it("is the one of the menu a page is named in, when the address names no language", () => {
    expect(languageOf("menu=es&id=100&jsoncontext=a.json")).toBe("es");
  });

  it("is the named language before the one of the menu", () => {
    expect(languageOf("menu=es&lang=pt&id=100")).toBe("pt");
  });

  it("is the language being read when the address names none, or one the documentation is not written in", () => {
    expect(languageOf("jsoncontext=a.json", "pt")).toBe("pt");
    expect(languageOf("lang=fr&menu=de", "es")).toBe("es");
    expect(languageOf("lang=fr&menu=pt", "es")).toBe("pt");
  });
});

const STORED = JSON.stringify({ format: "gitpagedocs-json-context", formatVersion: 1, language: "pt", version: "1.0.0", pages: [] });

/** An answer whose body tells when it is read and when it is given up on. */
function answer(body: string, contentType: string) {
  const response = new Response(body, { status: 200, headers: { "content-type": contentType } });
  const text = vi.spyOn(response, "text");
  const cancel = response.body ? vi.spyOn(response.body, "cancel") : undefined;
  return { response, text, cancel };
}

describe("reading a JSON context from a site that answers every address with a page", () => {
  it("says the file is missing without reading the page, and gives the page up", async () => {
    const page = answer("<!doctype html><html><body>documentation</body></html>", "text/html; charset=utf-8");

    expect(await readJsonContextFile("/x.json", async () => page.response)).toEqual({ status: "missing" });
    expect(page.text).not.toHaveBeenCalled();
    expect(page.cancel).toHaveBeenCalledTimes(1);
  });

  it.each(["application/json", "application/json; charset=utf-8", "text/plain; charset=utf-8", "application/octet-stream"])(
    "reads a file served as %s",
    async (contentType) => {
      const file = answer(STORED, contentType);

      expect(await readJsonContextFile("/x.json", async () => file.response)).toMatchObject({ status: "ready", text: STORED });
    },
  );

  it("reads a file a server names no kind for", async () => {
    const response = new Response(STORED, { status: 200 });
    response.headers.delete("content-type");

    expect(await readJsonContextFile("/x.json", async () => response)).toMatchObject({ status: "ready" });
  });
});

/** An answer whose file stops arriving midway. */
function brokenDownload(reason: unknown): Response {
  const response = new Response("{}", { status: 200, headers: { "content-type": "application/json" } });
  vi.spyOn(response, "text").mockRejectedValue(reason);
  return response;
}

describe("reading a JSON context whose download breaks midway", () => {
  it("says it failed, as when the site does not answer", async () => {
    const fetchFile = vi.fn<typeof fetch>(async () => brokenDownload(new TypeError("network error")));

    await expect(readJsonContextFile("/x.json", fetchFile)).resolves.toEqual({ status: "failed" });
  });

  it("rejects when the reader gave it up, as a fetch does", async () => {
    const request = new AbortController();
    const given = new DOMException("The operation was aborted.", "AbortError");
    const fetchFile = vi.fn<typeof fetch>(async () => {
      request.abort();
      return brokenDownload(given);
    });

    await expect(readJsonContextFile("/x.json", fetchFile, request.signal)).rejects.toBe(given);
  });
});
