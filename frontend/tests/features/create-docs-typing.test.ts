// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { isTypingIn } from "@/page-slices/create-docs/ui/browser";

const drawn = (html: string): Element => {
  document.body.innerHTML = html;
  return document.body.children[0];
};

describe("a key pressed in the studio", () => {
  it.each(["<input>", "<input type='search'>", "<input type='number'>", "<textarea></textarea>", "<select><option>One</option></select>"])("is one that is typed in %s", (html) => {
    expect(isTypingIn(drawn(html))).toBe(true);
  });

  it.each(["<input type='checkbox' role='switch'>", "<input type='radio'>", "<input type='range'>", "<input type='color'>", "<input type='file'>", "<button>Hide</button>", "<main></main>"])("is one of the studio in %s, where no text is written", (html) => {
    expect(isTypingIn(drawn(html))).toBe(false);
  });

  it("is one of the studio when it comes from no element", () => {
    expect(isTypingIn(window)).toBe(false);
    expect(isTypingIn(null)).toBe(false);
  });
});
