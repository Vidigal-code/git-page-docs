import { describe, expect, it } from "vitest";
import { CODE_LANGUAGES } from "@/entities/docs";
import { CODE_LABEL_KEYS, CODE_LANGUAGE_NAMES, resolveCodeLabels } from "@/widgets/docs-shell/model/code-labels";
// @ts-expect-error The language bundle is a plain .mjs data module.
import { defaultLangMenu } from "../../../cli/data/i18n-langmenu.mjs";

describe("code labels", () => {
  it("has English fallbacks", () => {
    const labels = resolveCodeLabels(undefined, "en");
    expect(labels.run).toBe("Run");
    expect(labels.title).toBe("Code");
  });

  it.each(["pt", "en", "es"])("is fully translated in %s", (language) => {
    const bundle = (defaultLangMenu as Record<string, Record<string, string>>)[language];
    for (const key of CODE_LABEL_KEYS) expect(bundle[key], key).toEqual(expect.any(String));
    expect(resolveCodeLabels(defaultLangMenu, language).run).toBe(bundle.codeRun);
  });

  it("names every programming language", () => {
    expect(Object.keys(CODE_LANGUAGE_NAMES)).toEqual([...CODE_LANGUAGES]);
  });
});
