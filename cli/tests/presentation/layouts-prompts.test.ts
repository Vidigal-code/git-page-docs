import { describe, it, expect, beforeEach, vi } from "vitest";

const clack = vi.hoisted(() => ({
  askSelect: vi.fn<(message: string, options: unknown[], initial?: string) => Promise<string>>(),
  askText: vi.fn<(options: { message: string; defaultValue?: string; validate?: (v: string) => string | undefined }) => Promise<string>>(),
}));
vi.mock("../../presentation/ui/clack", () => clack);

import { askLayoutsDir, askLayoutsSource } from "../../presentation/ui/layouts-prompts";

beforeEach(() => {
  for (const mock of Object.values(clack)) mock.mockReset();
});

describe("askLayoutsSource", () => {
  it("offers official and local layouts, pre-selecting the current choice", async () => {
    clack.askSelect.mockResolvedValue("local");
    await expect(askLayoutsSource(false)).resolves.toBe(true);
    expect(clack.askSelect).toHaveBeenCalledWith(
      "Layout source",
      [
        expect.objectContaining({ value: "official" }),
        expect.objectContaining({ value: "local", hint: "generated into gitpagelayouts/" }),
      ],
      "official",
    );

    clack.askSelect.mockResolvedValue("official");
    await expect(askLayoutsSource(true)).resolves.toBe(false);
    expect(clack.askSelect).toHaveBeenLastCalledWith("Layout source", expect.any(Array), "local");
  });
});

describe("askLayoutsDir", () => {
  it("normalizes the current value as default and the answer as result", async () => {
    clack.askText.mockResolvedValue("/meus-temas/");
    await expect(askLayoutsDir("\\custom\\", "/home/dev/site")).resolves.toBe("meus-temas");
    const options = clack.askText.mock.calls[0][0];
    expect(options).toMatchObject({ message: 'Layouts folder name, created in /home/dev/site (leave empty for "custom"):', defaultValue: "custom" });
    expect(options.validate?.("x")).toBeUndefined();
  });

  it("left empty, uses the usual folder in the folder the command was started in", async () => {
    clack.askText.mockResolvedValue("   ");
    await expect(askLayoutsDir("gitpagelayouts", "D:/GITHUB REPOSITORY/Nova pasta")).resolves.toBe("gitpagelayouts");
    const options = clack.askText.mock.calls[0][0];
    expect(options.message).toBe('Layouts folder name, created in D:/GITHUB REPOSITORY/Nova pasta (leave empty for "gitpagelayouts"):');
    expect(options.validate?.("")).toBeUndefined();
    expect(options.validate?.("   ")).toBeUndefined();
  });

  it("answered with the folder the command was started in, uses the usual folder there", async () => {
    const root = "D:/GITHUB REPOSITORY/Nova pasta";
    clack.askText.mockResolvedValue(String.raw`D:\GITHUB REPOSITORY\Nova pasta`);
    await expect(askLayoutsDir("gitpagelayouts", root)).resolves.toBe("gitpagelayouts");
    expect(clack.askText.mock.calls[0][0].validate?.(String.raw`D:\GITHUB REPOSITORY\Nova pasta` + "/")).toBeUndefined();
  });

  it("asks again for a folder outside the project, and takes a full path inside it", async () => {
    const root = "D:/GITHUB REPOSITORY/teste";
    clack.askText.mockResolvedValue("D:/GITHUB REPOSITORY/teste/temas");
    await expect(askLayoutsDir("gitpagelayouts", root)).resolves.toBe("temas");
    const { validate } = clack.askText.mock.calls[0][0];
    expect(validate?.("C:/temas")).toContain("outside the project");
    expect(validate?.("../temas")).toContain("outside the project");
    expect(validate?.("D:/GITHUB REPOSITORY/teste/temas")).toBeUndefined();
  });
});
