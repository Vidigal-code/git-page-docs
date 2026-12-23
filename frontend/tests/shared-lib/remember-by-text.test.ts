import { describe, expect, it } from "vitest";
import { rememberByText } from "@/shared/lib/remember-by-text";

/** A function that says what it was asked, and the texts it was asked for. */
function counted(): { asked: string[]; answer: (text: string) => string } {
  const asked: string[] = [];
  return {
    asked,
    answer: (text) => {
      asked.push(text);
      return `<${text}>`;
    },
  };
}

describe("rememberByText", () => {
  it("answers a text it has answered without asking for it again", () => {
    const { asked, answer } = counted();
    const remembered = rememberByText(answer, 100);

    expect(remembered("one")).toBe("<one>");
    expect(remembered("one")).toBe("<one>");
    expect(remembered("two")).toBe("<two>");
    expect(asked).toEqual(["one", "two"]);
  });

  it("forgets the text asked for longest ago when what it keeps passes its limit", () => {
    const { asked, answer } = counted();
    const remembered = rememberByText(answer, 8);

    remembered("aaaa");
    remembered("bbbb");
    remembered("cccc");
    remembered("bbbb");
    remembered("cccc");
    expect(asked).toEqual(["aaaa", "bbbb", "cccc"]);

    remembered("aaaa");
    expect(asked).toEqual(["aaaa", "bbbb", "cccc", "aaaa"]);
  });

  it("keeps to the last a text that was asked for again", () => {
    const { asked, answer } = counted();
    const remembered = rememberByText(answer, 8);

    remembered("aaaa");
    remembered("bbbb");
    remembered("aaaa");
    remembered("cccc");
    remembered("aaaa");
    expect(asked).toEqual(["aaaa", "bbbb", "cccc"]);

    remembered("bbbb");
    expect(asked).toEqual(["aaaa", "bbbb", "cccc", "bbbb"]);
  });

  it("answers a text longer than its limit and keeps what it had", () => {
    const { asked, answer } = counted();
    const remembered = rememberByText(answer, 4);

    remembered("aaaa");
    expect(remembered("too long")).toBe("<too long>");
    expect(remembered("too long")).toBe("<too long>");
    remembered("aaaa");
    expect(asked).toEqual(["aaaa", "too long", "too long"]);
  });

  it("keeps an answer that is empty", () => {
    const asked: string[] = [];
    const remembered = rememberByText((text) => {
      asked.push(text);
      return "";
    }, 100);

    expect(remembered("nothing")).toBe("");
    expect(remembered("nothing")).toBe("");
    expect(asked).toEqual(["nothing"]);
  });
});
