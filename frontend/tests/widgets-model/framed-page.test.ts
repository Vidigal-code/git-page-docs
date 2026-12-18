import { expect, it } from "vitest";
import { resolveFramedPage, resolveFrameSandbox } from "@/widgets/docs-shell/model/framed-page";

const SITE = "https://docs.example.com/project/";

it("accepts an http or https address and tells whether it is of the site itself", () => {
  expect(resolveFramedPage("https://api.example.com/swagger", SITE)).toEqual({ href: "https://api.example.com/swagger", sameOrigin: false });
  expect(resolveFramedPage("http://localhost:8080/docs", SITE)).toEqual({ href: "http://localhost:8080/docs", sameOrigin: false });
  expect(resolveFramedPage("https://docs.example.com/other/", SITE)).toEqual({ href: "https://docs.example.com/other/", sameOrigin: true });
  expect(resolveFramedPage("/swagger/index.html", SITE)).toEqual({ href: "https://docs.example.com/swagger/index.html", sameOrigin: true });
});

it("refuses an address that is not a page: a script, data, a file or nothing", () => {
  for (const address of ["javascript:alert(1)", " JavaScript:alert(1)", "data:text/html,<p>x</p>", "file:///etc/passwd", "blob:https://docs.example.com/1", "", "   ", undefined, "https://"]) {
    expect(resolveFramedPage(address, SITE), String(address)).toBeUndefined();
  }
});

it("lets a framed page work as it does on its own: scripts, forms, dialogs, downloads and its own origin", () => {
  const sandbox = resolveFrameSandbox("remote", { href: "https://api.example.com/swagger", sameOrigin: false }).split(" ");
  expect(sandbox).toEqual(expect.arrayContaining(["allow-scripts", "allow-forms", "allow-modals", "allow-downloads", "allow-popups", "allow-same-origin"]));
  expect(sandbox).not.toContain("allow-top-navigation");
});

it("keeps a page of this origin, named by a visited repository, away from the storage of the site", () => {
  const page = { href: "https://docs.example.com/other/", sameOrigin: true };
  expect(resolveFrameSandbox("remote", page).split(" ")).not.toContain("allow-same-origin");
  expect(resolveFrameSandbox("local", page).split(" ")).toContain("allow-same-origin");
});

it("gives an inline page of a visited repository no origin, and no forms or dialogs to any inline page", () => {
  expect(resolveFrameSandbox("remote", undefined)).toBe("allow-scripts allow-popups allow-popups-to-escape-sandbox");
  expect(resolveFrameSandbox("local", undefined)).toBe("allow-scripts allow-popups allow-popups-to-escape-sandbox allow-same-origin");
});
