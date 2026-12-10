import { describe, it, expect, beforeEach, vi } from "vitest";

const clack = vi.hoisted(() => ({
  askText: vi.fn<(options: { message: string; defaultValue?: string; placeholder?: string; validate?: (v: string) => string | undefined }) => Promise<string>>(),
  askConfirm: vi.fn<(message: string, initial?: boolean) => Promise<boolean>>(),
  note: vi.fn<(message: string, title?: string) => void>(),
}));
vi.mock("../../presentation/ui/clack", () => clack);

import { askPublishToPages, pagesSiteUrl, readSitePath } from "../../presentation/ui/publish-prompts";

beforeEach(() => {
  for (const mock of Object.values(clack)) mock.mockReset();
});

describe("pagesSiteUrl", () => {
  it("is the root of the repository site, or a folder of it", () => {
    expect(pagesSiteUrl("Vidigal-code", "energy-bill-ai-parser", "")).toBe("https://vidigal-code.github.io/energy-bill-ai-parser/");
    expect(pagesSiteUrl("vidigal-code", "energy-bill-ai-parser", "git-docs")).toBe("https://vidigal-code.github.io/energy-bill-ai-parser/git-docs/");
    expect(pagesSiteUrl("acme", "site", "docs/v2")).toBe("https://acme.github.io/site/docs/v2/");
  });
});

describe("readSitePath", () => {
  it("takes nothing as the root and drops the slashes around a path", () => {
    expect(readSitePath("")).toEqual({ path: "" });
    expect(readSitePath("  /  ")).toEqual({ path: "" });
    expect(readSitePath("/git-docs/")).toEqual({ path: "git-docs" });
    expect(readSitePath("docs\\v2")).toEqual({ path: "docs/v2" });
  });

  it("refuses what cannot be part of an address", () => {
    for (const value of ["my docs", "../docs", "docs?x", "https://example.com"]) {
      expect(readSitePath(value), value).toEqual({ problem: expect.stringContaining("letters, numbers") });
    }
  });
});

describe("askPublishToPages", () => {
  const repository = { owner: "Vidigal-code", repo: "git-page-docs" };

  it("asks whether to publish, then where, and shows the address of the site", async () => {
    clack.askConfirm.mockResolvedValueOnce(true);
    clack.askText.mockResolvedValue("/docs/");

    await expect(askPublishToPages({ ...repository, path: "" })).resolves.toEqual({ publish: true, path: "docs" });

    expect(clack.askConfirm.mock.calls).toEqual([["GitHub public (optional):", false]]);
    const question = clack.askText.mock.calls[0][0];
    expect(question).toMatchObject({ message: "GitHub public path (optional):", placeholder: "docs" });
    expect(question.validate?.("my docs")).toContain("letters, numbers");
    expect(question.validate?.("")).toBeUndefined();
    expect(clack.note).toHaveBeenCalledWith("https://vidigal-code.github.io/git-page-docs/docs/", "Site address");
  });

  it("keeps a path given on the command line and does not ask for it", async () => {
    clack.askConfirm.mockResolvedValue(true);
    await expect(askPublishToPages({ ...repository, path: "git-docs" })).resolves.toEqual({ publish: true, path: "git-docs" });
    expect(clack.askText).not.toHaveBeenCalled();
    expect(clack.note).toHaveBeenCalledWith("https://vidigal-code.github.io/git-page-docs/git-docs/", "Site address");
  });

  it("publishes nothing when the question is skipped, and at the root of the site when the path is", async () => {
    clack.askConfirm.mockResolvedValueOnce(false);
    await expect(askPublishToPages({ ...repository, path: "" })).resolves.toEqual({ publish: false, path: "" });
    expect(clack.askText).not.toHaveBeenCalled();
    expect(clack.note).not.toHaveBeenCalled();

    clack.askConfirm.mockResolvedValueOnce(true);
    clack.askText.mockResolvedValue("");
    await expect(askPublishToPages({ ...repository, path: "" })).resolves.toEqual({ publish: true, path: "" });
    expect(clack.note).toHaveBeenCalledWith("https://vidigal-code.github.io/git-page-docs/", "Site address");
  });
});
