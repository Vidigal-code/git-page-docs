import { ProviderError } from "@gitpagedocs/tools";
import type { AIProvider, GenerateRequest } from "@gitpagedocs/tools/ports";
import { describe, expect, it } from "vitest";
import { CTRL_C, ScriptedInput } from "../support/scripted-input";
import { ScriptedProvider } from "../support/scripted-provider";
import { type Scene, run, testContext } from "../support/test-context";

const KEY = "sk-ant-test-0123456789abcdef";
const ANTHROPIC = { global: { provider: "Anthropic (Claude)" } };

function answering(...replies: (string | Error)[]): ScriptedProvider {
  return new ScriptedProvider({ "": replies });
}

function scene(changes: Partial<Scene> = {}): Scene {
  return { config: ANTHROPIC, provider: answering("It builds documentation sites."), answers: { "Anthropic (Claude) API key:": KEY }, ...changes };
}

/** The texts of the messages of a request, in order. */
function said(request: GenerateRequest): string[] {
  return request.messages.map((message) => `${message.role}: ${message.content}`);
}

describe("gitpagedocs chat with a question", () => {
  it("prints the answer alone on the standard output, and what surrounds it on the error output", async () => {
    const context = await testContext(scene());

    await run(context, "chat", "What", "is", "this?");

    expect(context.out.text).toBe("It builds documentation sites.\n");
    expect(context.out.notices).toContain("Anthropic (Claude) · claude-opus-5-5");
    expect(said(context.provider.requests[0])).toEqual(["user: What is this?"]);
  });

  it("asks for the key each time, gives it to the provider and never shows it", async () => {
    const context = await testContext(scene());

    await run(context, "chat", "Hello");

    expect(context.prompter.asked).toEqual(["Anthropic (Claude) API key:"]);
    expect(context.provider.configs[0]).toMatchObject({ providerId: "anthropic", apiKey: KEY });
    expect(context.out.text + context.out.notices).not.toContain(KEY);
  });

  it("reads the key of the environment where nobody can answer", async () => {
    const context = await testContext(scene({ terminal: false, answers: {}, env: { ANTHROPIC_API_KEY: KEY } }));

    await run(context, "chat", "Hello");

    expect(context.prompter.asked).toEqual([]);
    expect(context.provider.configs[0].apiKey).toBe(KEY);
  });

  it("takes the question from what is piped in, after the one of the command line", async () => {
    const context = await testContext(scene({ input: new ScriptedInput({ piped: "const a = 1;" }) }));

    await run(context, "chat", "Explain this code:");

    expect(said(context.provider.requests[0])).toEqual(["user: Explain this code:\n\nconst a = 1;"]);
  });

  it("uses the provider and the model of the command line", async () => {
    const context = await testContext(scene({ answers: { "OpenAI API key:": "sk-openai-test" } }));

    await run(context, "chat", "Hello", "--provider", "openai", "--model", "gpt-test");

    expect(context.provider.configs[0]).toMatchObject({ providerId: "openai", model: "gpt-test", apiKey: "sk-openai-test" });
  });

  it("sends nothing to the endpoint that was saved for another provider, nor asks for its model", async () => {
    const config = { global: { provider: "Ollama (local)", model: "llama3.2", baseUrl: "http://localhost:11434" } };
    const context = await testContext(scene({ config }));

    await run(context, "chat", "Hello", "--provider", "anthropic");

    expect(context.provider.configs).toEqual([{ providerId: "anthropic", model: "claude-opus-5-5", baseUrl: undefined, apiKey: KEY }]);
  });

  it("asks which provider when none is set, and stops where it cannot ask", async () => {
    const asking = await testContext(scene({ config: {}, answers: { "AI provider:": "anthropic", "Anthropic (Claude) API key:": KEY } }));
    const silent = await testContext(scene({ config: {}, terminal: false, answers: {} }));

    await run(asking, "chat", "Hello");

    expect(asking.prompter.asked).toEqual(["AI provider:", "Anthropic (Claude) API key:"]);
    await expect(run(silent, "chat", "Hello")).rejects.toThrow("No AI provider is set for my-project");
  });

  it("answers as a documentation assistant, or as --system says", async () => {
    const standard = await testContext(scene());
    const custom = await testContext(scene());

    await run(standard, "chat", "Hello");
    await run(custom, "chat", "Hello", "--system", "Answer in one word.");

    expect(standard.provider.requests[0].system).toContain("documentation and coding assistant");
    expect(custom.provider.requests[0].system).toBe("Answer in one word.");
  });

  it("answers from the files of the project with --project, and names the files it read", async () => {
    const files = { "src/engine.ts": "export function ignite() { return 'spark'; }", "README.md": "# Engine\nThe engine ignites with a spark." };
    const context = await testContext(scene({ files }));

    await run(context, "chat", "How does the engine ignite?", "--project");

    const [request] = context.provider.requests;
    expect(request.system).toContain("using only the project excerpts");
    expect(request.messages[0].content).toContain("Question:\nHow does the engine ignite?");
    expect(request.messages[0].content).toContain("return 'spark'");
    expect(context.out.notices).toMatch(/Sources: .*src\/engine\.ts:1-1/);
    expect(context.steps).toEqual(["Reading the project", "Thinking"]);
  });

  it.each(["src/engine.py", "cmd/engine.go", "src/Engine.java", "Makefile"])("reads %s with --project, as the documentation does", async (file) => {
    const context = await testContext(scene({ files: { [file]: "ignite the engine with a spark" } }));

    await run(context, "chat", "How does the engine ignite?", "--project");

    expect(context.out.notices).toContain(`Sources: ${file}:1-1`);
  });

  it("leaves out the documentation and the layouts of the project with --project, whatever their folders are called", async () => {
    const text = "The engine ignites with a spark.";
    const files = { "src/engine.ts": `// ${text}`, "site/docs/versions/1.0.0/en/md/engine.md": text, "themes/engine.json": JSON.stringify({ note: text }) };
    const config = { ...ANTHROPIC, projects: [{ project: "my-project", outputDir: "site/config.json", layoutsDir: "themes" }] };
    const context = await testContext(scene({ config, files }));

    await run(context, "chat", "How does the engine ignite?", "--project");

    expect(context.out.notices).toContain("Sources: src/engine.ts:1-1\n");
  });

  it("never sends a file that holds credentials with --project", async () => {
    const files = { "README.md": "The database password is kept apart.", "secrets.yml": "database_password: hunter2" };
    const context = await testContext(scene({ files }));

    await run(context, "chat", "What is the database password?", "--project");

    const sent = JSON.stringify(context.provider.requests);
    expect(sent).toContain("kept apart");
    expect(sent).not.toContain("hunter2");
  });

  it("reports what the provider refused, without the key", async () => {
    const provider = answering(new ProviderError(`401: the key ${KEY} is not valid`, { details: { status: 401 } }));
    const context = await testContext(scene({ provider }));

    const failure = await run(context, "chat", "Hello").then(
      () => new Error("The command did not fail."),
      (caught: unknown) => caught as Error,
    );

    expect(failure.message).toContain("401");
    expect(failure.message).not.toContain(KEY);
  });

  it("says how to ask when there is no question and nobody to type one", async () => {
    const context = await testContext(scene({ terminal: false, env: { ANTHROPIC_API_KEY: KEY } }));

    await expect(run(context, "chat")).rejects.toThrow('gitpagedocs chat "your question"');
    expect(context.provider.requests).toEqual([]);
  });
});

describe("gitpagedocs chat as a conversation", () => {
  it("answers each line with the lines before it, until /exit", async () => {
    const provider = answering("Hello.", "A static site.");
    const context = await testContext(scene({ provider, input: new ScriptedInput({ lines: ["Hi", "", "What does it build?", "/exit", "never sent"] }) }));

    await run(context, "chat");

    expect(context.out.text).toBe("Hello.\nA static site.\n");
    expect(provider.requests.map(said)).toEqual([["user: Hi"], ["user: Hi", "assistant: Hello.", "user: What does it build?"]]);
    expect(context.out.notices).toContain("Chat with Anthropic (Claude) · claude-opus-5-5");
    expect(context.out.notices).toContain("Bye.");
  });

  it("forgets the conversation with /clear and explains itself with /help", async () => {
    const provider = answering("One.", "Two.");
    const context = await testContext(scene({ provider, input: new ScriptedInput({ lines: ["First", "/clear", "/help", "Second"] }) }));

    await run(context, "chat");

    expect(provider.requests.map(said)).toEqual([["user: First"], ["user: Second"]]);
    expect(context.out.notices).toContain("Conversation cleared.");
    expect(context.out.notices).toContain("/clear forgets the conversation");
  });

  it("goes on after a reply that failed, without the question that got no answer", async () => {
    const provider = answering(new ProviderError("400: the request is not valid", { details: { status: 400 } }), "Fine now.");
    const context = await testContext(scene({ provider, input: new ScriptedInput({ lines: ["First", "Second"] }) }));

    await run(context, "chat");

    expect(context.out.notices).toContain("Error: 400: the request is not valid");
    expect(provider.requests.map(said)).toEqual([["user: First"], ["user: Second"]]);
    expect(context.out.text).toBe("Fine now.\n");
  });

  it("stops the reply being written on Ctrl+C and keeps what was written in the conversation", async () => {
    const input = new ScriptedInput({ lines: ["Tell me everything", "And then?"] });
    const requests: GenerateRequest[] = [];
    const provider: AIProvider = {
      id: "anthropic",
      capabilities: { streaming: true, vision: false, audio: false },
      generate: async () => ({ text: "", model: "" }),
      async *stream(request) {
        requests.push(request);
        if (requests.length > 1) {
          yield "The end.";
          return;
        }
        yield "It all began";
        input.interrupt();
        await new Promise((_resolve, reject) => {
          if (request.signal?.aborted) reject(request.signal.reason as Error);
          request.signal?.addEventListener("abort", () => reject(request.signal?.reason as Error));
        });
      },
    };
    const context = await testContext(scene({ provider, input }));

    await run(context, "chat");

    // The notice starts on a line of its own.
    expect(context.out.screen).toContain("It all began\nInterrupted.\n");
    expect(requests.map(said)).toEqual([["user: Tell me everything"], ["user: Tell me everything", "assistant: It all began", "user: And then?"]]);
    expect(context.out.text).toBe("It all began\nThe end.\n");
  });

  it("leaves on the second Ctrl+C while nothing is being written", async () => {
    const provider = answering("Hello.");
    const context = await testContext(scene({ provider, input: new ScriptedInput({ lines: ["Hi", CTRL_C, CTRL_C, "never sent"] }) }));

    await run(context, "chat");

    expect(context.out.notices).toContain("Press Ctrl+C again to exit.");
    expect(provider.requests).toHaveLength(1);
    expect(context.out.notices).toContain("Bye.");
  });

  it("stays after one Ctrl+C when a line is typed next", async () => {
    const provider = answering("Hello.", "Still here.");
    const context = await testContext(scene({ provider, input: new ScriptedInput({ lines: ["Hi", CTRL_C, "You there?", CTRL_C, "/exit"] }) }));

    await run(context, "chat");

    expect(provider.requests).toHaveLength(2);
  });
});
