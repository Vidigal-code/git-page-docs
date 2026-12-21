import { expect, it } from "vitest";
import { resolveContainerMode } from "@/widgets/docs-shell/model/container-mode";

it("supports either fixed mode without allowing links to override it", () => {
  const modern = new URLSearchParams("containerMode=modern");
  const classic = new URLSearchParams("containerMode=classic");
  expect(resolveContainerMode({ enabled: false }, modern)).toBe("classic");
  expect(resolveContainerMode({ enabled: false, defaultMode: "modern" }, classic)).toBe("modern");
});

it("uses the configured default for invalid links and accepts an explicit classic link", () => {
  const settings = { enabled: true, defaultMode: "modern" } as const;
  expect(resolveContainerMode(settings, new URLSearchParams("containerMode=invalid"))).toBe("modern");
  expect(resolveContainerMode(settings, new URLSearchParams("containerMode=classic"))).toBe("classic");
  expect(resolveContainerMode(undefined, new URLSearchParams())).toBe("classic");
});
