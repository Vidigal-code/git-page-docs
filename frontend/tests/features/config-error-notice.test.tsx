// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { findConfigError } from "@/entities/docs/lib/config-error";
import { DEFAULT_CONFIG_PATH } from "@/shared/config/constants";
import { ConfigErrorNotice } from "@/features/config-error/ui/config-error-notice";
import { resolveConfigErrorLabels } from "@/features/config-error/model/config-error-labels";
// @ts-expect-error .mjs data module has no declaration file.
import { defaultLangMenu } from "../../../cli/data/i18n-langmenu.mjs";

const LANGUAGES = ["pt", "en", "es"] as const;
const LABEL_KEYS = [
  "configErrorTitle", "configErrorOutdatedSummary", "configErrorDetailsTitle", "configErrorOutdatedReason", "configErrorFileLabel",
  "configErrorOutdatedKeyLabel", "configErrorCurrentKeyLabel", "configErrorSuggestionTitle", "configErrorOutdatedSuggestion",
  "configErrorPartSummary", "configErrorPartReason", "configErrorPartProblemLabel", "configErrorPartSuggestion",
];

afterEach(cleanup);

describe("findConfigError", () => {
  it("returns nothing for a configuration in the current format", () => {
    expect(findConfigError(DEFAULT_CONFIG_PATH, { site: { defaultTheme: "aurora" }, versionControl: { versions: [] } })).toBeUndefined();
  });

  it("names the file and the outdated keys", () => {
    expect(findConfigError(DEFAULT_CONFIG_PATH, { VersionControl: { versions: [] } })).toEqual({
      kind: "outdatedFormat",
      file: "gitpagedocs/config.json",
      keys: [{ path: "VersionControl", replacement: "versionControl" }],
    });
  });
});

describe("resolveConfigErrorLabels", () => {
  it("has a formal message in Portuguese, English and Spanish", () => {
    for (const language of LANGUAGES) {
      for (const key of LABEL_KEYS) expect(defaultLangMenu[language][key], `${language}.${key}`).toEqual(expect.stringMatching(/\S/));
    }
    expect(resolveConfigErrorLabels(defaultLangMenu, "pt").title).toBe("Não foi possível renderizar a documentação");
    expect(resolveConfigErrorLabels(defaultLangMenu, "es").title).toBe("No fue posible renderizar la documentación");
    expect(resolveConfigErrorLabels(defaultLangMenu, "en").suggestion).toContain("update the documentation");
  });

  it("falls back to English when the documentation carries no such labels", () => {
    const labels = resolveConfigErrorLabels({ pt: {}, en: {}, es: {} }, "pt");
    expect(labels.title).toBe("The documentation could not be rendered");
    expect(Object.values(labels).every((text) => text.length > 0)).toBe(true);
  });
});

describe("ConfigErrorNotice", () => {
  it("states the failure, the error found and the suggestion", () => {
    const error = findConfigError("gitpagedocs/docs/versions/1.0.0/config.json", { "routes-md": [{ id: 1, RouteguideBrand: true }] });
    if (!error) throw new Error("expected an outdated configuration");
    render(<ConfigErrorNotice error={error} labels={resolveConfigErrorLabels(defaultLangMenu, "en")} />);

    const alert = screen.getByRole("alert");
    expect(within(alert).getByRole("heading", { level: 1 }).textContent).toBe("The documentation could not be rendered");
    expect(alert.textContent).toContain("Outdated configuration format");
    expect(alert.textContent).toContain("gitpagedocs/docs/versions/1.0.0/config.json");
    const rows = within(alert).getAllByRole("row").map((row) => row.textContent);
    expect(rows).toEqual(["Outdated keyCurrent key", "routes-mdroutesMd", "routes-md[].RouteguideBrandrouteGuideBrand"]);
    expect(alert.textContent).toContain("Please update the documentation");
  });

  it("names the file of extends that could not be used, in the language of the reader", () => {
    const reason = '"gitpagedocs/config/site.json", named in "extends" of gitpagedocs/config.json, could not be read';
    render(<ConfigErrorNotice error={{ kind: "unusablePart", file: "gitpagedocs/config.json", reason }} labels={resolveConfigErrorLabels(defaultLangMenu, "pt")} />);

    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain('um dos arquivos que ela indica em "extends" não pôde ser usado');
    expect(alert.textContent).toContain("Arquivo de configuração inutilizável");
    expect(alert.textContent).toContain("Arquivo: gitpagedocs/config.json");
    expect(within(alert).getByTestId("config-error-problem").textContent).toBe(`Problema: ${reason}`);
    expect(within(alert).queryByRole("table")).toBeNull();
    expect(alert.textContent).toContain('retire-o de "extends"');
  });
});
