import { describe, it, expect } from "vitest";
import { resolveProjectFolder } from "../contracts/project-folder.mjs";

const WINDOWS_ROOT = String.raw`D:\GITHUB REPOSITORY\teste`;
const POSIX_ROOT = "/home/dev/site";

describe("resolveProjectFolder", () => {
  it("keeps a folder written relative to the project, with forward slashes", () => {
    expect(resolveProjectFolder("gitpagelayouts", WINDOWS_ROOT)).toEqual({ folder: "gitpagelayouts" });
    expect(resolveProjectFolder(String.raw`themes\custom\ `, WINDOWS_ROOT)).toEqual({ folder: "themes/custom" });
    expect(resolveProjectFolder("/meus-temas/", POSIX_ROOT)).toEqual({ folder: "meus-temas" });
    expect(resolveProjectFolder("./docs//site", POSIX_ROOT)).toEqual({ folder: "docs/site" });
  });

  it("takes a full path inside the project as the folder it names there", () => {
    expect(resolveProjectFolder(String.raw`D:\GITHUB REPOSITORY\teste\temas`, WINDOWS_ROOT)).toEqual({ folder: "temas" });
    expect(resolveProjectFolder("d:/github repository/TESTE/temas/escuros/", WINDOWS_ROOT)).toEqual({ folder: "temas/escuros" });
    expect(resolveProjectFolder("/home/dev/site/layouts", POSIX_ROOT)).toEqual({ folder: "layouts" });
  });

  it("refuses the project folder itself, which the full path typed at the prompt names", () => {
    for (const input of [WINDOWS_ROOT, WINDOWS_ROOT + String.raw`\ `.trim(), "d:/github repository/teste", "."]) {
      expect(resolveProjectFolder(input, WINDOWS_ROOT)).toEqual({ problem: expect.stringContaining("inside the project"), usesDefault: true });
    }
    expect(resolveProjectFolder(POSIX_ROOT, POSIX_ROOT)).toEqual({ problem: expect.stringContaining("inside the project"), usesDefault: true });
  });

  it("refuses a folder outside the project", () => {
    for (const input of [String.raw`C:\temas`, String.raw`D:\GITHUB REPOSITORY\outro`, String.raw`D:\GITHUB REPOSITORY\teste-2\temas`, String.raw`\\server\share\temas`, "../temas", "a/../../b"]) {
      expect(resolveProjectFolder(input, WINDOWS_ROOT)).toEqual({ problem: expect.stringContaining("outside the project") });
    }
  });

  it("asks for a name when there is none", () => {
    for (const input of ["", "   ", undefined, null]) {
      expect(resolveProjectFolder(input, POSIX_ROOT)).toEqual({ problem: "A folder name is required.", usesDefault: true });
    }
  });

  it("refuses characters no folder name can have", () => {
    expect(resolveProjectFolder("temas:claros", POSIX_ROOT)).toEqual({ problem: expect.stringContaining("cannot be used") });
    expect(resolveProjectFolder("temas?", WINDOWS_ROOT)).toEqual({ problem: expect.stringContaining("cannot be used") });
  });
});
