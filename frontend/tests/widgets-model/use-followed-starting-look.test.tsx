// @vitest-environment jsdom
import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resolveContainerMode, startingContainerMode } from "@/widgets/docs-shell/model/container-mode";
import { useFollowedStartingLook, type StartingLook } from "@/widgets/docs-shell/model/use-followed-starting-look";

const LOOK: StartingLook = { themeId: "aurora-dark", containerMode: "classic", isContainerModeChosen: true };
const addressStyle = (): string | null => new URLSearchParams(window.location.search).get("containerMode");

interface Followed {
  isFollowed: boolean;
  look: StartingLook;
}

function follow(isFollowed: boolean) {
  const onThemeChange = vi.fn<(themeId: string) => void>();
  const hook = renderHook(({ isFollowed: follows, look }: Followed) => useFollowedStartingLook(follows, look, onThemeChange), { initialProps: { isFollowed, look: LOOK } });
  const show = (look: StartingLook): void => hook.rerender({ isFollowed, look });
  return { onThemeChange, show };
}

beforeEach(() => {
  window.history.replaceState(null, "", "/create-docs?theme=nord-dark&containerMode=modern");
});

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

describe("the look a site starts with, in a page that edits the site", () => {
  it("leaves the look its reader chose when the page opens", () => {
    const { onThemeChange } = follow(true);

    expect(onThemeChange).not.toHaveBeenCalled();
    expect(addressStyle()).toBe("modern");
  });

  it("shows the theme the site starts with as soon as its settings name another", () => {
    const { onThemeChange, show } = follow(true);

    show({ ...LOOK, themeId: "aurora-light" });
    expect(onThemeChange).toHaveBeenCalledTimes(1);
    expect(onThemeChange).toHaveBeenLastCalledWith("aurora-light");

    // Drawn again with the same settings, the reader keeps what was chosen since.
    show({ ...LOOK, themeId: "aurora-light" });
    expect(onThemeChange).toHaveBeenCalledTimes(1);
  });

  it("shows the container style the site starts with as soon as its settings name another", () => {
    const { show } = follow(true);

    show({ ...LOOK, containerMode: "modern" });
    expect(addressStyle()).toBe("modern");
    show({ ...LOOK, containerMode: "classic" });
    expect(addressStyle()).toBe("classic");
  });

  it("says the style the site starts with once its reader may no longer choose one, and again when the choice comes back", () => {
    const { show } = follow(true);

    show({ ...LOOK, isContainerModeChosen: false });
    // The address no longer names a style the page does not show.
    expect(addressStyle()).toBe("classic");

    window.history.replaceState(null, "", "/create-docs?containerMode=modern");
    show(LOOK);
    expect(addressStyle()).toBe("classic");
  });

  it("follows nothing in a documentation that is read", () => {
    const { onThemeChange, show } = follow(false);

    show({ themeId: "aurora-light", containerMode: "classic", isContainerModeChosen: false });

    expect(onThemeChange).not.toHaveBeenCalled();
    expect(addressStyle()).toBe("modern");
  });

  it("has no theme to show for a site with none", () => {
    const { onThemeChange, show } = follow(true);

    show({ ...LOOK, themeId: undefined });

    expect(onThemeChange).not.toHaveBeenCalled();
  });
});

describe("the container style a visit starts with", () => {
  it("is the one the site names, or else the Classic one", () => {
    expect(startingContainerMode({ defaultMode: "modern" })).toBe("modern");
    expect(startingContainerMode({ enabled: true })).toBe("classic");
    expect(startingContainerMode(undefined)).toBe("classic");
    expect(startingContainerMode({ defaultMode: "wide" as "modern" })).toBe("classic");
  });

  it("is what a page is drawn in unless its reader may choose and its address names another", () => {
    const asked = new URLSearchParams("containerMode=modern");

    expect(resolveContainerMode({ enabled: true, defaultMode: "classic" }, asked)).toBe("modern");
    expect(resolveContainerMode({ enabled: false, defaultMode: "classic" }, asked)).toBe("classic");
    expect(resolveContainerMode({ enabled: true, defaultMode: "modern" }, new URLSearchParams())).toBe("modern");
  });
});
