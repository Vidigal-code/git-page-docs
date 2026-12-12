import { describe, expect, it, vi } from "vitest";
import { enterVideoFullscreen } from "@/features/video-playback";

type Video = Parameters<typeof enterVideoFullscreen>[0];
const PAGE = { fullscreenElement: null };

describe("video fullscreen", () => {
  it("asks the browser to show the video in fullscreen", () => {
    const requestFullscreen = vi.fn(async () => undefined);

    enterVideoFullscreen({ requestFullscreen } as unknown as Video, PAGE);

    expect(requestFullscreen).toHaveBeenCalledOnce();
  });

  it("leaves the video where it is when the browser refuses", async () => {
    const requestFullscreen = vi.fn(async () => { throw new Error("denied"); });

    expect(() => enterVideoFullscreen({ requestFullscreen } as unknown as Video, PAGE)).not.toThrow();
    await Promise.resolve();
    expect(requestFullscreen).toHaveBeenCalledOnce();
  });

  it("uses the fullscreen player of a phone browser that has no element fullscreen", () => {
    const webkitEnterFullscreen = vi.fn();

    enterVideoFullscreen({ webkitEnterFullscreen } as unknown as Video, PAGE);

    expect(webkitEnterFullscreen).toHaveBeenCalledOnce();
  });

  it("does nothing when something is already in fullscreen or the browser has no fullscreen at all", () => {
    const requestFullscreen = vi.fn(async () => undefined);

    enterVideoFullscreen({ requestFullscreen } as unknown as Video, { fullscreenElement: {} as Element });

    expect(requestFullscreen).not.toHaveBeenCalled();
    expect(() => enterVideoFullscreen({} as unknown as Video, PAGE)).not.toThrow();
  });
});
