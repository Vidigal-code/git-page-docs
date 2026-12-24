import { describe, expect, it } from "vitest";
import { baseThemeOf, type ThemeSummary } from "@/page-slices/create-docs/model/themes";
import { format, root } from "@/page-slices/create-docs/model/project";
import { official } from "./create-docs-fixtures";

const theme = (id: string, isOffered = true): ThemeSummary => ({ id, name: id, mode: "dark", isOffered, isOwn: false });
const THEMES = [theme("alpine", false), theme("basalt"), theme("nord"), theme("ocean")];
const startingWith = (defaultTheme: string) => ({ ...official(), [root]: format({ site: { defaultTheme } }) });

describe("the theme a new one starts as a copy of", () => {
  it("is the one the page is drawn with", () => {
    expect(baseThemeOf(startingWith("nord"), THEMES, "ocean")).toBe("ocean");
  });

  it("is the one the site starts with while the page names none, or one there is not", () => {
    expect(baseThemeOf(startingWith("nord"), THEMES, null)).toBe("nord");
    expect(baseThemeOf(startingWith("nord"), THEMES, "gone")).toBe("nord");
  });

  it("is the first one the site offers when it starts with none of them", () => {
    expect(baseThemeOf(official(), THEMES, null)).toBe("basalt");
    expect(baseThemeOf(startingWith("gone"), THEMES, null)).toBe("basalt");
    expect(baseThemeOf(official(), [theme("alpine", false)], null)).toBe("alpine");
  });
});
