import { describe, expect, it } from "vitest";
import { markdownFileName } from "@/widgets/docs-shell/model/markdown-file-name";

describe("markdownFileName", () => {
  it("uses the file name of the route path, else a slug of the title", () => {
    expect(markdownFileName("gitpagedocs/docs/versions/0.0.3/pt/getting-started.md")).toBe("getting-started.md");
    expect(markdownFileName("docs/readme")).toBe("readme.md");
    expect(markdownFileName(undefined, "Primeiros passos!")).toBe("primeiros-passos.md");
    expect(markdownFileName(undefined, "--Olá, mundo--")).toBe("ola-mundo.md");
    expect(markdownFileName(undefined, undefined)).toBe("document.md");
  });
});
