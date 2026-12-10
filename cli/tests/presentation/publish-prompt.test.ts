import { beforeEach, describe, expect, it, vi } from "vitest";

const clack = vi.hoisted(() => ({
  askText: vi.fn<(options: { message: string; defaultValue?: string; validate?: (v: string) => string | undefined }) => Promise<string>>(),
  askConfirm: vi.fn<(message: string, initial?: boolean) => Promise<boolean>>(),
  note: vi.fn<(message: string, title?: string) => void>(),
}));
vi.mock("../../presentation/ui/clack", () => clack);

import { askPublishTarget } from "../../ai/presentation/publish-prompt";

beforeEach(() => {
  clack.askText.mockReset();
  clack.askConfirm.mockReset();
  clack.note.mockReset();
});

describe("askPublishTarget", () => {
  it("publishes nothing when the user declines, without asking for the repository", async () => {
    clack.askConfirm.mockResolvedValue(false);

    await expect(askPublishTarget({ owner: "acme", repo: "docs" })).resolves.toBeUndefined();

    expect(clack.askConfirm).toHaveBeenCalledWith(
      "Publish the documentation to GitHub Pages when generation finishes? (commits and pushes gitpagedocs/ and the Pages workflow)",
      true,
    );
    expect(clack.askText).not.toHaveBeenCalled();
  });

  it("suggests the repository of the git remote and returns the confirmed target", async () => {
    clack.askConfirm.mockResolvedValue(true);
    clack.askText.mockResolvedValueOnce(" acme ").mockResolvedValueOnce("docs").mockResolvedValueOnce("");

    await expect(askPublishTarget({ owner: "acme", repo: "docs" })).resolves.toEqual({ owner: "acme", repo: "docs" });
    expect(clack.note).toHaveBeenCalledWith("https://acme.github.io/docs/", "Site address");

    expect(clack.askText.mock.calls[0][0]).toMatchObject({ message: "GitHub owner (user or organization):", defaultValue: "acme" });
    expect(clack.askText.mock.calls[1][0]).toMatchObject({ message: "GitHub repository name:", defaultValue: "docs" });
  });

  it("defaults to not publishing and to empty answers when no git remote is known", async () => {
    clack.askConfirm.mockResolvedValue(true);
    clack.askText.mockResolvedValueOnce("someone").mockResolvedValueOnce("site.docs").mockResolvedValueOnce("/git-docs/");

    await expect(askPublishTarget(null)).resolves.toEqual({ owner: "someone", repo: "site.docs", path: "git-docs" });
    expect(clack.askText.mock.calls[2][0].message).toBe("Path of the site (leave empty for https://someone.github.io/site.docs/):");
    expect(clack.note).toHaveBeenCalledWith("https://someone.github.io/site.docs/git-docs/", "Site address");

    expect(clack.askConfirm.mock.calls[0][1]).toBe(false);
    expect(clack.askText.mock.calls[0][0].defaultValue).toBe("");
  });

  it("rejects owner and repository names GitHub would not accept", async () => {
    clack.askConfirm.mockResolvedValue(true);
    clack.askText.mockResolvedValue("ok");
    await askPublishTarget(null);

    const owner = clack.askText.mock.calls[0][0].validate;
    const repo = clack.askText.mock.calls[1][0].validate;
    for (const bad of ["", " ", "-lead", "a/b", "a b", "x".repeat(40)]) expect(owner?.(bad)).toBe("Provide a valid GitHub user or organization name.");
    for (const bad of ["", "a/b", "a b", "..", "x".repeat(101)]) expect(repo?.(bad)).toBe("Provide a valid GitHub repository name.");
    expect(owner?.("Vidigal-code")).toBeUndefined();
    expect(repo?.("git-page-docs")).toBeUndefined();
    expect(repo?.("my.site_2")).toBeUndefined();
  });
});
