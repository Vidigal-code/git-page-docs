import { ProviderError } from "@gitpagedocs/tools";
import { toErrorMessage } from "@gitpagedocs/tools/errors";
import type { AiRequestSettings, DocumentationOptions, LanguageCode } from "../../config/model";
import { UsageError } from "../../errors";
import type { DocumentationPage } from "../../site/project-site";
import type { CompletionRequest } from "../client";
import type { SourceFile } from "../sources/source-file";
import { SourceReader, readExcerpts } from "./excerpts";
import { inParallel } from "../in-parallel";
import { mainFiles, renderInventory } from "./inventory";
import { CONTINUE_PROMPT, type PageAnswer, parsePageAnswer, renderPage, translatorSystem, writerPrompt, writerSystem } from "./page";
import { PlanError, type PlannedPage, parsePlan, planRetryPrompt, plannerPrompt, plannerSystem } from "./plan";

/** What is documented and how. */
export interface DocumentationRequest {
  project: string;
  contextPrompt: string;
  /** Languages of the pages. They are written in the first one and translated to the others. */
  languages: string[];
  files: SourceFile[];
  options: DocumentationOptions;
  limits: Pick<AiRequestSettings, "contextChars" | "concurrency">;
}

/** The model that writes: one answer per request. */
export interface Completer {
  complete(request: CompletionRequest): Promise<string>;
}

/** What a generation tells while it runs. */
export interface GenerationEvents {
  /** The step that is running, and how far it is. */
  progress(label: string): void;
  /** Something the person should know about the result. */
  notice(text: string): void;
}

/** A generation the provider did not let end. */
export interface Interruption {
  /** Why the provider stopped answering. */
  reason: string;
  /** What the documentation lacks: the pages that were not written, then the ones each language still reads in the main one. */
  missing: string[];
}

/** What a generation wrote. */
export interface GeneratedDocumentation {
  pages: DocumentationPage[];
  /** Present when the provider stopped answering before the end. */
  interruption?: Interruption;
}

/** Share of a planning request the list of files may take; the content of the main files takes the rest. */
const INVENTORY_SHARE = 0.4;
/** One file takes at most this share of the sources of a request, so a long file does not crowd out the others. */
const LARGEST_FILE_SHARE = 1 / 3;
const MAIN_FILES_READ = 12;

const LANGUAGE_NAMES: Readonly<Record<LanguageCode, string>> = { pt: "Brazilian Portuguese", en: "English", es: "Spanish" };

function languageName(code: string): string {
  return (LANGUAGE_NAMES as Readonly<Record<string, string>>)[code] ?? code;
}

/** A page of the plan with what the model wrote for it. */
interface WrittenPage {
  planned: PlannedPage;
  answer: PageAnswer;
}

/** Whether the model answered, and declined: the next page may well be written, unlike after a request that failed. */
function isRefusal(error: unknown): boolean {
  return error instanceof ProviderError && error.details?.stopReason === "refusal";
}

/** The files a page is written from: the ones its plan names, a folder standing for every file in it. */
function sourcesOf(page: PlannedPage, files: readonly SourceFile[]): SourceFile[] {
  const named = new Map<string, SourceFile>();
  for (const written of page.sources) {
    const source = written.trim().replace(/^\.\//, "");
    if (source === "") continue;
    const folder = source.endsWith("/") ? source : `${source}/`;
    for (const file of files) {
      if (file.name === source || file.name.startsWith(folder)) named.set(file.name, file);
    }
  }
  return [...named.values()];
}

/** One run of the generation: a plan, a page per entry of the plan, a translation per page and language. */
class Generation {
  private readonly reader: SourceReader;
  private readonly mainLanguage: string;
  private readonly introduction: SourceFile[];
  /** Why the provider stopped answering; nothing is sent to it after that. */
  private failure?: Error;

  constructor(
    private readonly request: DocumentationRequest,
    private readonly client: Completer,
    private readonly events: GenerationEvents,
  ) {
    this.reader = new SourceReader(events.notice);
    [this.mainLanguage] = request.languages;
    const main = mainFiles(request.files, MAIN_FILES_READ);
    this.introduction = main.length > 0 ? main : request.files.slice(0, MAIN_FILES_READ);
  }

  async run(): Promise<GeneratedDocumentation> {
    const plan = await this.plan();
    const written = await this.write(plan);
    const pages = written.map(({ planned, answer }): DocumentationPage => ({
      slug: planned.slug,
      titles: { [this.mainLanguage]: answer.title || planned.title },
      descriptions: { [this.mainLanguage]: answer.description || planned.description },
      contents: { [this.mainLanguage]: answer.markdown },
    }));
    const unwritten = plan.filter((planned) => !written.some((page) => page.planned === planned)).map(({ title }) => title);
    const missing = unwritten.length > 0 ? [`not written: ${unwritten.join(", ")}`] : [];
    for (const language of this.request.languages.slice(1)) {
      const untranslated = await this.translate(pages, language);
      if (untranslated > 0) missing.push(`not translated to ${languageName(language)}: ${untranslated} of ${pages.length} pages`);
    }
    return this.failure ? { pages, interruption: { reason: this.failure.message, missing } } : { pages };
  }

  private get fileBudget(): number {
    return Math.floor(this.request.limits.contextChars * LARGEST_FILE_SHARE);
  }

  private async plan(): Promise<PlannedPage[]> {
    const { project, contextPrompt, files, options, limits } = this.request;
    this.events.progress("Planning the documentation");
    const inventory = renderInventory(files, Math.floor(limits.contextChars * INVENTORY_SHARE));
    const excerpts = await readExcerpts(this.introduction, { total: limits.contextChars - inventory.length, perFile: this.fileBudget }, this.reader);
    const system = plannerSystem({ project, contextPrompt, language: languageName(this.mainLanguage), options, contextChars: limits.contextChars });
    const asked = { role: "user" as const, content: plannerPrompt(inventory, excerpts) };
    const first = await this.client.complete({ system, messages: [asked] });
    try {
      return parsePlan(first, options.maxPages);
    } catch (error) {
      if (!(error instanceof PlanError)) throw error;
      const again = { role: "user" as const, content: planRetryPrompt(error.message) };
      const second = await this.client.complete({ system, messages: [asked, { role: "assistant", content: first }, again] });
      return this.planOrStop(second);
    }
  }

  private planOrStop(answer: string): PlannedPage[] {
    try {
      return parsePlan(answer, this.request.options.maxPages);
    } catch (error) {
      if (!(error instanceof PlanError)) throw error;
      throw new UsageError(`The model did not answer with a plan of the documentation (${error.message}). Run the command again, or choose another model with "gitpagedocs config".`, { cause: error });
    }
  }

  private async write(plan: readonly PlannedPage[]): Promise<WrittenPage[]> {
    const failures: string[] = [];
    const written = await this.forEachPage("Writing the pages", plan, async (planned) => {
      try {
        const answer = await this.writePage(planned, plan);
        if (!answer.complete) this.events.notice(`The page "${planned.title}" was cut by the model before its end: read it and complete what is missing.`);
        return { planned, answer };
      } catch (error) {
        failures.push(toErrorMessage(error));
        this.missed(`The page "${planned.title}" was not written`, error);
        return undefined;
      }
    });
    const pages = written.filter((page): page is WrittenPage => page !== undefined);
    if (pages.length === 0) throw new ProviderError(`No page could be written: ${failures[0]}`);
    return pages;
  }

  private async writePage(planned: PlannedPage, plan: readonly PlannedPage[]): Promise<PageAnswer> {
    const { project, contextPrompt, files, options, limits } = this.request;
    const named = sourcesOf(planned, files);
    const sources = named.length > 0 ? named : this.introduction;
    const excerpts = await readExcerpts(sources, { total: limits.contextChars, perFile: this.fileBudget }, this.reader);
    return this.completePage({
      system: writerSystem({ project, contextPrompt, language: languageName(this.mainLanguage), options, pages: plan }, planned),
      messages: [{ role: "user", content: writerPrompt(planned, excerpts) }],
    });
  }

  /** Adds a language to the pages. One that cannot be translated stays in the main language there: how many do is returned. */
  private async translate(pages: readonly DocumentationPage[], language: string): Promise<number> {
    const main = this.mainLanguage;
    let untranslated = 0;
    const system = translatorSystem(languageName(main), languageName(language));
    await this.forEachPage(`Translating to ${languageName(language)}`, pages, async (page) => {
      const original = { title: page.titles[main], description: page.descriptions[main], markdown: page.contents[main], complete: true };
      let translated: PageAnswer = original;
      try {
        translated = await this.completePage({ system, messages: [{ role: "user", content: renderPage(original) }] });
        if (!translated.complete) this.events.notice(`The translation of "${original.title}" to ${languageName(language)} was cut by the model before its end: read it and complete what is missing.`);
      } catch (error) {
        untranslated += 1;
        this.missed(`The page "${original.title}" was not translated to ${languageName(language)} and stays in ${languageName(main)} there`, error);
      }
      page.titles[language] = translated.title || original.title;
      page.descriptions[language] = translated.description || original.description;
      page.contents[language] = translated.markdown;
    });
    return untranslated;
  }

  /** Tells why a page is missing. What is missing because the provider stopped answering is told once, with the result. */
  private missed(what: string, error: unknown): void {
    if (!this.failure) this.events.notice(`${what}: ${toErrorMessage(error)}`);
  }

  /** Sends a request, unless the provider already stopped answering: the next one would fail as the last one did. */
  private async ask(request: CompletionRequest): Promise<string> {
    if (this.failure) throw this.failure;
    try {
      return await this.client.complete(request);
    } catch (error) {
      if (!isRefusal(error)) this.failure ??= error instanceof Error ? error : new Error(toErrorMessage(error));
      throw error;
    }
  }

  /** The page a request is answered with; an answer that stopped before the end of the page is continued once. */
  private async completePage(request: CompletionRequest): Promise<PageAnswer> {
    const first = await this.ask(request);
    const page = parsePageAnswer(first);
    const answer = page.complete
      ? page
      : parsePageAnswer(first + (await this.ask({ ...request, messages: [...request.messages, { role: "assistant", content: first }, { role: "user", content: CONTINUE_PROMPT }] })));
    if (answer.markdown === "") throw new ProviderError("the model answered with an empty page");
    return answer;
  }

  /** Runs a step for every page, a few at a time, telling how many are done. */
  private forEachPage<T, R>(label: string, pages: readonly T[], work: (page: T) => Promise<R>): Promise<R[]> {
    let done = 0;
    const report = (): void => this.events.progress(`${label} (${done}/${pages.length})`);
    report();
    return inParallel(pages, this.request.limits.concurrency, async (page) => {
      const result = await work(page);
      done += 1;
      report();
      return result;
    });
  }
}

/**
 * Writes the documentation of a project with a model: plans its pages from
 * the list of files, writes each page from the files its plan names, then
 * translates each page to the other languages. A page the model declines is
 * left out; once a request fails for good nothing else is sent, and what was
 * written until then is returned with what it lacks.
 */
export function generateDocumentation(request: DocumentationRequest, client: Completer, events: GenerationEvents): Promise<GeneratedDocumentation> {
  return new Generation(request, client, events).run();
}
