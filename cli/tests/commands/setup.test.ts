import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { readJson } from "../support/temp-folder";
import { run, testContext } from "../support/test-context";

describe("gitpagedocs setup --first-run, as the install runs it", () => {
  it("asks the questions of the first run when there is no configuration yet", async () => {
    const context = await testContext({ answers: { "Folder where .gitpagedocsconfig is saved:": "", "Set the defaults of the AI documentation:": "later" } });

    await run(context, "setup", "--first-run");

    expect(context.prompter.asked).toEqual(["Folder where .gitpagedocsconfig is saved:", "Set the defaults of the AI documentation:"]);
    expect(existsSync(path.join(context.homeDir, ".gitpagedocsconfig"))).toBe(true);
  });

  it("asks nothing and writes nothing when the configuration is already there", async () => {
    const context = await testContext({ config: { global: { provider: "OpenAI" } } });

    await run(context, "setup", "--first-run");

    expect(context.prompter.asked).toEqual([]);
    expect(context.out.text).toBe("");
  });

  it("is not listed in the help: it is how the install asks, not a way to use the CLI", async () => {
    const context = await testContext();

    await run(context, "help", "setup").catch(() => undefined);

    expect(context.out.text).toContain("gitpagedocs setup");
    expect(context.out.text).not.toContain("--first-run");
  });
});

describe("gitpagedocs setup over defaults that are already there", () => {
  const LOCAL = { provider: "Ollama (local)", model: "llama3.2", baseUrl: "http://localhost:11434" };

  it.each([
    ["stay with the provider they were saved for", "ollama", LOCAL],
    ["go when another one is chosen", "anthropic", { provider: "Anthropic (Claude)" }],
    ["go when none is", "none", {}],
  ])("the model and the endpoint %s", async (_which, provider, saved) => {
    const answers = {
      "Folder where .gitpagedocsconfig is saved:": "",
      "Set the defaults of the AI documentation:": "now",
      "AI provider that writes the documentation:": provider,
      "Languages to document": ["pt", "en"],
      "What the AI should know about the documentation you want:": "Short pages.",
    };
    const context = await testContext({ config: { global: LOCAL }, answers });

    await run(context, "setup");

    expect((await readJson(context.homeDir, ".gitpagedocsconfig")).global).toEqual({ ...saved, languages: ["pt", "en"], contextPrompt: "Short pages." });
  });
});
