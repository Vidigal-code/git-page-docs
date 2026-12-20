import path from "node:path";
import type { ProjectDocumentation } from "../../src/site/project-site";
import type { SiteTarget } from "../../src/site/template-site";

const PACKAGE_DIR = path.resolve(__dirname, "../..");

/** The site of the repository Ada/engine, in the standard folders and with the official layouts. */
export function siteTarget(projectDir: string, changes: Partial<SiteTarget> = {}): SiteTarget {
  return {
    projectDir,
    packageDir: PACKAGE_DIR,
    folders: { docsFolder: "gitpagedocs", layoutsFolder: "gitpagelayouts" },
    repository: { owner: "Ada", repo: "engine" },
    ...changes,
  };
}

/** A documentation of two pages, written in Portuguese and in English. */
export function documentation(changes: Partial<ProjectDocumentation> = {}): ProjectDocumentation {
  return {
    name: "engine",
    languages: ["pt", "en"],
    version: "1.0.0",
    updateDate: "2026-12-19",
    pages: [
      {
        slug: "overview",
        titles: { pt: "Visão geral", en: "Overview" },
        descriptions: { pt: "O que o projeto faz", en: "What the project does" },
        contents: { pt: "# Visão geral\n\nTexto.", en: "# Overview\n\nText.\n\n" },
      },
      {
        slug: "architecture",
        titles: { pt: "Arquitetura", en: "Architecture" },
        descriptions: { pt: "Como é feito", en: "How it is built" },
        contents: { pt: "# Arquitetura", en: "# Architecture" },
      },
    ],
    ...changes,
  };
}
