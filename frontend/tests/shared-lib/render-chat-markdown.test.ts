import { describe, expect, it } from "vitest";
import { renderChatMarkdown } from "@/shared/lib/render-chat-markdown";

describe("renderChatMarkdown", () => {
  it("keeps the formatting of an answer", () => {
    const html = renderChatMarkdown("# Title\n\n**bold** [docs](https://example.com)\n\n```ts\nconst a = 1;\n```\n\n| a |\n|---|\n| 1 |");
    for (const part of ["<h1>", "<strong>bold</strong>", 'href="https://example.com"', "<pre><code", "<table>"]) {
      expect(html).toContain(part);
    }
  });

  it.each([
    ["a script", "<script>alert(1)</script>"],
    ["an event", '<b onclick="alert(1)">x</b>'],
    ["an image event", "<img src=x onerror=alert(1)>"],
    ["a frame", '<iframe src="https://evil.example.com"></iframe>'],
    ["a script address", "[x](javascript:alert(1))"],
    ["a form", '<form action="https://evil.example.com"><input name="key"></form>'],
    ["an image that would send the conversation away", "![x](https://evil.example.com/?q=secret)"],
  ])("removes %s", (_case, markdown) => {
    expect(renderChatMarkdown(markdown)).not.toMatch(/script|onclick|onerror|iframe|form|evil|<input|<img/);
  });
});
