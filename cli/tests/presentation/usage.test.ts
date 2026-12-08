import { describe, it, expect } from "vitest";
import { assertUsage } from "../../presentation/options/usage";

function problem(...args: string[]): string {
  try {
    assertUsage(args);
  } catch (error) {
    expect(error).toMatchObject({ name: "UsageError" });
    return (error as Error).message;
  }
  return "";
}

describe("assertUsage", () => {
  it("accepts every documented way of generating", () => {
    const accepted = [
      [],
      ["init"],
      ["--no-interactive", "--owner", "acme", "--repo", "site"],
      ["--owner=acme", "--repo=site", "-y"],
      ["--acme", "--site"],
      ["--layoutconfig", "--layouts-dir", "assets/layouts", "--no-interactive"],
      ["--home", "--output", "gitpagedocshome", "--search", "true", "--path", "docs"],
      ["--home", "--search=false", "--path="],
      ["--build", "--serve", "--full", "--push", "-i", "--interactive", "--yes", "--pages-actions"],
      ["deploy", "--owner", "acme", "--repo", "site"],
      ["pages"],
    ];
    for (const args of accepted) expect(problem(...args), args.join(" ")).toBe("");
  });

  it("leaves the arguments of the documentation generator to it", () => {
    for (const args of [["ai", "repo", "--anything"], ["document:file", "x"], ["document"], ["--ai", "--whatever"]]) {
      expect(problem(...args), args.join(" ")).toBe("");
    }
  });

  it("names a command it does not know instead of generating", () => {
    expect(problem("foo")).toContain('Unknown command "foo"');
    expect(problem("hlep", "--owner", "acme")).toContain('Unknown command "hlep"');
    expect(problem("foo")).toContain('"gitpagedocs help"');
  });

  it("names an option it does not know", () => {
    expect(problem("--hlep")).toContain('Unknown option "--hlep"');
    expect(problem("--owner", "acme", "--verbose")).toContain('Unknown option "--verbose"');
    expect(problem("--a", "--b", "--c")).toContain("Unknown option");
    expect(problem("-x")).toContain('Unknown option "-x"');
    expect(problem("--build=yes")).toContain('Unknown option "--build=yes"');
    // The two-word spelling of owner and repository is not mixed with the named one.
    expect(problem("--acme", "--site", "--owner", "other")).toContain('Unknown option "--acme"');
  });

  it("asks for the value an option was written without", () => {
    for (const option of ["--owner", "--repo", "--path", "--output", "--layouts-dir", "--search"]) {
      expect(problem(option), option).toContain(`${option} needs a value`);
      expect(problem(option, "--build"), option).toContain(`${option} needs a value`);
    }
    expect(problem("--output=")).toContain("--output needs a value");
  });

  it("accepts only true or false for the repository search", () => {
    expect(problem("--home", "--search", "maybe")).toContain('--search takes "true" or "false"');
    expect(problem("--home", "--search=1")).toContain('--search takes "true" or "false"');
  });
});
