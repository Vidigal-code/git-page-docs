import { ProviderError } from "@gitpagedocs/tools";
import { describe, expect, it } from "vitest";
import { generateDocumentation, type DocumentationRequest } from "../../src/ai/documentation/generate";
import { inParallel } from "../../src/ai/in-parallel";
import { renderInventory } from "../../src/ai/documentation/inventory";
import { parsePageAnswer } from "../../src/ai/documentation/page";
import { parsePlan } from "../../src/ai/documentation/plan";
import type { SourceFile } from "../../src/ai/sources/source-file";
import { defaultConfig } from "../../src/config/model";
import { UsageError } from "../../src/errors";
import { ScriptedModel } from "../support/scripted-model";

function file(name: string, content: string): SourceFile {
  return { name, size: content.length, read: () => Promise.resolve(content) };
}

const FILES = [
  file("README.md", "# Engine\nRuns things."),
  file("package.json", '{"name":"engine","version":"2.1.0"}'),
  file("src/main.ts", "export function main() {}"),
  file("src/cli/run.ts", "export function run() {}"),
];

const PLAN = JSON.stringify({
  pages: [
    { slug: "overview", title: "Visão geral", description: "O que é o projeto", sources: ["README.md"] },
    { slug: "Architecture!", title: "Arquitetura", description: "Como é feito", sources: ["src/", "missing.ts"] },
  ],
});

function page(title: string, description: string, markdown: string): string {
  return `<doc-title>${title}</doc-title>\n<doc-description>${description}</doc-description>\n<doc-page>\n${markdown}\n</doc-page>`;
}

/** The model answered, and declined to write this page. */
function declined(): ProviderError {
  return new ProviderError("Anthropic declined to answer this request.", { details: { stopReason: "refusal" } });
}

/** The provider answers nothing more: the next request would fail too. */
function exhausted(): ProviderError {
  return new ProviderError("Anthropic request failed: 429: spending limit reached", { details: { status: 429 } });
}

function request(changes: Partial<DocumentationRequest> = {}): DocumentationRequest {
  const { documentation, ai } = defaultConfig().config;
  return { project: "engine", contextPrompt: "Write for newcomers.", languages: ["pt", "en"], files: FILES, options: documentation, limits: ai, ...changes };
}

class Events {
  readonly steps: string[] = [];
  readonly notices: string[] = [];
  progress = (label: string): void => {
    this.steps.push(label);
  };
  notice = (text: string): void => {
    this.notices.push(text);
  };
}

describe("renderInventory", () => {
  it("lists every file with its size while the list fits", () => {
    expect(renderInventory(FILES, 1_000)).toBe("README.md (21 bytes)\npackage.json (35 bytes)\nsrc/main.ts (25 bytes)\nsrc/cli/run.ts (24 bytes)");
  });

  it("counts the files of the deepest folders instead of naming them when the list is too long", () => {
    expect(renderInventory(FILES, 85)).toBe("README.md (21 bytes)\npackage.json (35 bytes)\nsrc/main.ts (25 bytes)\nsrc/cli/ (1 file)");
    expect(renderInventory(FILES, 70)).toBe("README.md (21 bytes)\npackage.json (35 bytes)\nsrc/ (2 files)");
  });

  it("says how many lines were left out when even the folders do not fit", () => {
    expect(renderInventory(FILES, 40)).toBe("README.md (21 bytes)\n(2 more lines were left out)");
  });

  it("takes more files than a call takes as arguments", () => {
    const files = Array.from({ length: 200_000 }, (_, index) => ({ name: `data/${index}/file.ts`, read: () => Promise.resolve("") }));

    expect(renderInventory(files, 1_000)).toBe("data/ (200000 files)");
  });
});

describe("parsePlan", () => {
  it("reads the pages of an answer, also when the model wraps it in a code block", () => {
    const pages = parsePlan(`Here is the plan:\n\`\`\`json\n${PLAN}\n\`\`\``, 12);

    expect(pages).toEqual([
      { slug: "overview", title: "Visão geral", description: "O que é o projeto", sources: ["README.md"] },
      { slug: "architecture", title: "Arquitetura", description: "Como é feito", sources: ["src/", "missing.ts"] },
    ]);
  });

  it("gives every page a file name of its own and keeps the most pages allowed", () => {
    const plan = JSON.stringify({ pages: [{ slug: "guide", title: "A" }, { slug: "Guide", title: "B" }, { slug: "???", title: "C" }, { slug: "extra", title: "D" }] });

    expect(parsePlan(plan, 3).map((planned) => planned.slug)).toEqual(["guide", "guide-2", "page-3"]);
  });

  it("writes a file name without accents and without the marks around it", () => {
    const plan = JSON.stringify({ pages: [{ slug: "¡Visão geral!", title: "A" }, { slug: "visao-geral", title: "B" }, { slug: "Visão  Geral", title: "C" }] });

    expect(parsePlan(plan, 3).map((planned) => planned.slug)).toEqual(["visao-geral", "visao-geral-2", "visao-geral-3"]);
  });

  it("says why an answer is not a plan", () => {
    expect(() => parsePlan("I cannot do that.", 12)).toThrow("it holds no JSON object");
    expect(() => parsePlan("{ pages: [ }", 12)).toThrow("it is not valid JSON");
    expect(() => parsePlan('{"pages":[]}', 12)).toThrow('"pages" lists no page');
    expect(() => parsePlan('{"pages":[{"slug":"a"}]}', 12)).toThrow("page 1 has no title");
  });
});

describe("parsePageAnswer", () => {
  it("reads the title, the description and the page", () => {
    expect(parsePageAnswer(page("Overview", "What it is", "# Overview\n\nText."))).toEqual({
      title: "Overview",
      description: "What it is",
      markdown: "# Overview\n\nText.",
      complete: true,
    });
  });

  it("knows that an answer was cut before the end of the page", () => {
    const cut = parsePageAnswer("<doc-title>Overview</doc-title>\n<doc-description>What it is</doc-description>\n<doc-page>\n# Overview\n\nTex");

    expect(cut).toMatchObject({ markdown: "# Overview\n\nTex", complete: false });
  });

  it("takes an answer without the marks as the page, titled by its first heading", () => {
    expect(parsePageAnswer("```markdown\n# Guide\n\nSteps.\n```")).toEqual({ title: "Guide", description: "", markdown: "# Guide\n\nSteps.", complete: true });
  });

  it("titles a page by its first heading that has a text", () => {
    expect(parsePageAnswer("#\n\nIntroduction\n\n## Steps\n\n#   Guide  \n").title).toBe("Guide");
    expect(parsePageAnswer("Only text.").title).toBe("");
  });

  it("keeps the code blocks of a page that came wrapped in one", () => {
    const wrapped = "```md\n# Guide\n\n```sh\nnpm install\n```\n```";

    expect(parsePageAnswer(wrapped).markdown).toBe("# Guide\n\n```sh\nnpm install\n```");
  });

  it("leaves a page that starts with a code block as it is", () => {
    const page = "```sh\nnpm install\n```\n\n# Guide";

    expect(parsePageAnswer(page).markdown).toBe(page);
  });
});

describe("inParallel", () => {
  it("keeps the order of the items and never runs more than the limit at once", async () => {
    let running = 0;
    let most = 0;

    const results = await inParallel([30, 10, 20, 5], 2, async (milliseconds, index) => {
      running += 1;
      most = Math.max(most, running);
      await new Promise((resolve) => setTimeout(resolve, milliseconds));
      running -= 1;
      return `${index}:${milliseconds}`;
    });

    expect(results).toEqual(["0:30", "1:10", "2:20", "3:5"]);
    expect(most).toBe(2);
  });
});

/** One request at a time, so the replies of the model are given in the order they are written in. */
const ONE_BY_ONE = { ...defaultConfig().config.ai, concurrency: 1 };

describe("generateDocumentation", () => {
  function model(changes: ConstructorParameters<typeof ScriptedModel>[0] = {}): ScriptedModel {
    return new ScriptedModel({
      "You plan the documentation": PLAN,
      "You write one page": (sent) => (ScriptedModel.asked(sent).includes("README.md") ? page("Visão geral", "O que é", "# Visão geral") : page("Arquitetura", "Como é", "# Arquitetura")),
      "You translate one page": (sent) => (ScriptedModel.asked(sent).includes("Visão geral") ? page("Overview", "What it is", "# Overview") : page("Architecture", "How", "# Architecture")),
      ...changes,
    });
  }

  it("plans the pages, writes each one from its sources and translates it to the other languages", async () => {
    const ai = model();
    const events = new Events();

    const written = await generateDocumentation(request(), ai, events);

    expect(written).toEqual({
      pages: [
        { slug: "overview", titles: { pt: "Visão geral", en: "Overview" }, descriptions: { pt: "O que é", en: "What it is" }, contents: { pt: "# Visão geral", en: "# Overview" } },
        { slug: "architecture", titles: { pt: "Arquitetura", en: "Architecture" }, descriptions: { pt: "Como é", en: "How" }, contents: { pt: "# Arquitetura", en: "# Architecture" } },
      ],
    });
    expect(ai.requests).toHaveLength(5);
    expect(events.notices).toEqual([]);
    expect(events.steps).toEqual([
      "Planning the documentation",
      "Writing the pages (0/2)",
      "Writing the pages (1/2)",
      "Writing the pages (2/2)",
      "Translating to English (0/2)",
      "Translating to English (1/2)",
      "Translating to English (2/2)",
    ]);
  });

  it("tells the planner what exists and what the author asks for", async () => {
    const ai = model();

    await generateDocumentation(request(), ai, new Events());
    const [plan] = ai.sent("You plan the documentation");

    expect(plan.system).toContain("Write for newcomers.");
    expect(plan.system).toContain("Brazilian Portuguese");
    expect(plan.system).toContain("At most 12 pages");
    expect(ScriptedModel.asked(plan)).toContain("src/cli/run.ts (24 bytes)");
    expect(ScriptedModel.asked(plan)).toContain("# Engine\nRuns things.");
  });

  it("gives the writer of a page the files its plan names, a folder standing for every file in it", async () => {
    const ai = model();

    await generateDocumentation(request(), ai, new Events());
    const [overview, architecture] = ai.sent("You write one page").map(ScriptedModel.asked);

    expect(overview).toContain("===== README.md =====\n# Engine\nRuns things.");
    expect(overview).not.toContain("src/main.ts");
    expect(architecture).toContain("===== src/main.ts =====\nexport function main() {}");
    expect(architecture).toContain("===== src/cli/run.ts =====");
  });

  it("asks the writer for the facts of the project, never for a report on the files they come from", async () => {
    const ai = model();

    await generateDocumentation(request(), ai, new Events());
    const [{ system }] = ai.sent("You write one page");

    expect(system).toContain("The reader does not see these files");
    expect(system).not.toContain("say that the sources do not cover it");
  });

  it("asks for diagrams whose labels cannot break them, and for none when the architecture is left out", async () => {
    const ai = model();
    const { options } = request();

    await generateDocumentation(request(), ai, new Events());
    await generateDocumentation(request({ options: { ...options, includeArchitecture: false } }), ai, new Events());
    const [documented, , leftOut] = ai.sent("You write one page").map(({ system }) => system);

    expect(documented).toContain("language mermaid, with the text of every node and link between double quotes");
    expect(leftOut).not.toContain("mermaid");
  });

  it("has the translator keep the code and translate the words a reader finds in it", async () => {
    const ai = model();

    await generateDocumentation(request(), ai, new Events());
    const [{ system }] = ai.sent("You translate one page");

    expect(system).toContain("from Brazilian Portuguese to English");
    expect(system).toContain("Inside code, translate only the comments, the placeholders (such as <folder>) and the text of diagrams.");
  });

  it("writes one language without translating anything", async () => {
    const ai = model();

    const { pages } = await generateDocumentation(request({ languages: ["en"] }), ai, new Events());

    expect(ai.sent("You translate one page")).toEqual([]);
    expect(pages[0].titles).toEqual({ en: "Visão geral" });
  });

  it("asks once more for a plan it cannot read, saying why", async () => {
    const ai = model({ "You plan the documentation": ["Sure! Let me think about it.", PLAN] });

    const { pages } = await generateDocumentation(request(), ai, new Events());
    const [, second] = ai.sent("You plan the documentation");

    expect(pages).toHaveLength(2);
    expect(second.messages.map((message) => message.role)).toEqual(["user", "assistant", "user"]);
    expect(ScriptedModel.asked(second)).toContain("it holds no JSON object");
  });

  it("stops when the model gives no plan twice", async () => {
    const ai = model({ "You plan the documentation": "No." });

    const attempt = generateDocumentation(request(), ai, new Events());

    await expect(attempt).rejects.toThrow(UsageError);
    await expect(attempt).rejects.toThrow(/did not answer with a plan/);
  });

  it("lets the model finish a page that was cut, and says so when it stays unfinished", async () => {
    const start = "<doc-title>Visão geral</doc-title>\n<doc-description>O que é</doc-description>\n<doc-page>\n# Visão geral\n\nPrimeira";
    const finished = model({ "You write one page": [start, " parte.\n</doc-page>", page("Arquitetura", "Como é", "# Arquitetura")] });
    const unfinished = model({ "You write one page": [start, " parte, e", page("Arquitetura", "Como é", "# Arquitetura")] });
    const events = new Events();

    const { pages } = await generateDocumentation(request({ languages: ["pt"], limits: ONE_BY_ONE }), finished, new Events());
    await generateDocumentation(request({ languages: ["pt"], limits: ONE_BY_ONE }), unfinished, events);

    expect(pages[0].contents.pt).toBe("# Visão geral\n\nPrimeira parte.");
    expect(finished.sent("You write one page")[1].messages.map((message) => message.role)).toEqual(["user", "assistant", "user"]);
    expect(events.notices).toEqual(['The page "Visão geral" was cut by the model before its end: read it and complete what is missing.']);
  });

  it.each([
    ["the model declined to write", declined(), "Anthropic declined to answer this request."],
    ["the model left empty", page("Visão geral", "O que é", ""), "the model answered with an empty page"],
  ])("leaves out a page %s and goes on with the others", async (_which, answer, reason) => {
    const ai = model({ "You write one page": [answer, page("Arquitetura", "Como é", "# Arquitetura")] });
    const events = new Events();

    const { pages, interruption } = await generateDocumentation(request({ languages: ["pt"], limits: ONE_BY_ONE }), ai, events);

    expect(pages.map((written) => written.slug)).toEqual(["architecture"]);
    expect(interruption).toBeUndefined();
    expect(events.notices).toEqual([`The page "Visão geral" was not written: ${reason}`]);
  });

  it("keeps the page in the main language where the model declined to translate it", async () => {
    const ai = model({ "You translate one page": [declined(), page("Architecture", "How", "# Architecture")] });
    const events = new Events();

    const { pages, interruption } = await generateDocumentation(request({ limits: ONE_BY_ONE }), ai, events);

    expect(pages[0].contents).toEqual({ pt: "# Visão geral", en: "# Visão geral" });
    expect(pages[1].contents.en).toBe("# Architecture");
    expect(interruption).toBeUndefined();
    expect(events.notices).toEqual(['The page "Visão geral" was not translated to English and stays in Brazilian Portuguese there: Anthropic declined to answer this request.']);
  });

  it("asks nothing more of a provider that stopped answering, and gives back what it wrote with what is missing", async () => {
    const ai = model({ "You write one page": [page("Visão geral", "O que é", "# Visão geral"), exhausted()] });
    const events = new Events();

    const { pages, interruption } = await generateDocumentation(request({ limits: ONE_BY_ONE }), ai, events);

    expect(pages.map((written) => [written.slug, written.contents])).toEqual([["overview", { pt: "# Visão geral", en: "# Visão geral" }]]);
    expect(interruption).toEqual({
      reason: "Anthropic request failed: 429: spending limit reached",
      missing: ["not written: Arquitetura", "not translated to English: 1 of 1 pages"],
    });
    expect(ai.sent("You translate one page")).toEqual([]);
    expect(events.notices).toEqual([]);
  });

  it("says how many pages a language lacks when the provider stops in the middle of a translation", async () => {
    const ai = model({ "You translate one page": [page("Overview", "What it is", "# Overview"), exhausted()] });

    const { pages, interruption } = await generateDocumentation(request({ limits: ONE_BY_ONE }), ai, new Events());

    expect(pages.map((written) => written.titles.en)).toEqual(["Overview", "Arquitetura"]);
    expect(interruption?.missing).toEqual(["not translated to English: 1 of 2 pages"]);
  });

  it("stops when the provider answered for no page, without asking for the others", async () => {
    const ai = model({ "You write one page": new Error("invalid x-api-key") });

    await expect(generateDocumentation(request({ limits: ONE_BY_ONE }), ai, new Events())).rejects.toThrow("No page could be written: invalid x-api-key");
    expect(ai.sent("You write one page")).toHaveLength(1);
  });

  it("goes on without a source that cannot be read, and says which", async () => {
    const broken: SourceFile = { name: "README.md", size: 10, read: () => Promise.reject(new Error("GitHub answered 500")) };
    const events = new Events();

    await generateDocumentation(request({ files: [broken, ...FILES.slice(1)], languages: ["pt"] }), model(), events);

    expect(events.notices).toContain("README.md could not be read and was left out: GitHub answered 500");
  });

  it("cuts a source that is longer than what one request takes", async () => {
    const long = file("README.md", "x".repeat(9_000));
    const ai = model();

    await generateDocumentation(request({ files: [long, ...FILES.slice(1)], languages: ["pt"], limits: { ...defaultConfig().config.ai, contextChars: 6_000 } }), ai, new Events());
    const overview = ScriptedModel.asked(ai.sent("You write one page")[0]);

    expect(overview).toContain(`${"x".repeat(2_000)}\n[the file goes on: only its beginning is shown]`);
    expect(overview).not.toContain("x".repeat(2_001));
  });
});
