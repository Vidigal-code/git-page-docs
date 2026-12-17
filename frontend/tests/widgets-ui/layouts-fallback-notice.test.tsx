// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { LayoutsFallbackNotice } from "@/features/layouts-fallback";

afterEach(cleanup);

const langmenu = { en: { menuClose: "Close" }, pt: { layoutsFallbackTitle: "Os layouts deste projeto não foram renderizados", menuClose: "Fechar" } };
const missing = (file: string) => ({ kind: "missing" as const, file });

it("alerts that the official layouts replaced the ones of the project, and why", () => {
  render(<LayoutsFallbackNotice issues={[missing("layouts/config.json"), { kind: "invalid", file: "layouts/templates/a.json" }]} langmenu={langmenu} language="en" />);
  const alert = screen.getByRole("alert");
  expect(alert.textContent).toContain("The layouts of this project were not rendered");
  expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual(["layouts/config.json: not found or could not be read", "layouts/templates/a.json: invalid content"]);
  expect(screen.getByRole("link").getAttribute("href")).toBe("https://github.com/Vidigal-code/git-page-docs/tree/main/gitpagelayouts");
});

it("is written in the language of the page and goes away when closed", () => {
  render(<LayoutsFallbackNotice issues={[missing("a.json")]} langmenu={langmenu} language="pt" />);
  expect(screen.getByRole("alert").textContent).toContain("Os layouts deste projeto não foram renderizados");
  fireEvent.click(screen.getByRole("button", { name: "Fechar" }));
  expect(screen.queryByRole("alert")).toBeNull();
});

it("names only the first files of a long list", () => {
  render(<LayoutsFallbackNotice issues={Array.from({ length: 12 }, (_, index) => missing(`${index}.json`))} langmenu={langmenu} language="en" />);
  const items = screen.getAllByRole("listitem");
  expect(items).toHaveLength(6);
  expect(items[5].textContent).toBe("+7");
});

it("shows nothing when there is no issue", () => {
  render(<LayoutsFallbackNotice issues={undefined} langmenu={langmenu} language="en" />);
  expect(screen.queryByRole("alert")).toBeNull();
});
