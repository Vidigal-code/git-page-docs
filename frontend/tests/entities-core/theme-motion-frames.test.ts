import { describe, expect, it } from "vitest";
import type { ThemeTemplate } from "@/entities/docs";
import { resolveThemeBackground } from "@/entities/docs";
import { containerEntrance } from "@/entities/docs/lib/theme/container-entrance";
import { MAX_MOTION_FRAMES, frameAt, resolveMotionFrames } from "@/entities/docs/lib/theme/motion-frames";
import { particleKeyframes, particleStyle } from "@/features/theme-background/model/particle-style";

const STILL = { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 };

describe("the frames a movement is written with", () => {
  it("are read in the order of their moments, with what a frame leaves out as it stands still", () => {
    expect(resolveMotionFrames([{ at: 1, y: 20 }, { at: 0, x: -30 }, { at: 0.25, scale: 2, opacity: 0 }])).toEqual([
      { ...STILL, at: 0, x: -30 }, { ...STILL, at: 0.25, scale: 2, opacity: 0 }, { ...STILL, at: 1, y: 20 },
    ]);
  });

  it("are spread evenly when they say no moment", () => {
    expect(resolveMotionFrames([{ x: 1 }, { x: 2 }, { x: 3 }]).map(frame => frame.at)).toEqual([0, 0.5, 1]);
  });

  it("stay within what can be drawn, and are no more than a movement needs", () => {
    const [first, last] = resolveMotionFrames([{ at: -4, x: -9000, scale: -1, opacity: 7 }, { at: 9, y: 9000, rotate: 99999 }]);
    expect(first).toMatchObject({ at: 0, x: -200, scale: 0, opacity: 1 });
    expect(last).toMatchObject({ at: 1, y: 200, rotate: 1080 });
    expect(resolveMotionFrames(Array.from({ length: 90 }, () => ({ x: 1 })))).toHaveLength(MAX_MOTION_FRAMES);
  });

  it.each([undefined, null, "spin", {}, [], [{ x: 4 }], ["a", 3], [null, { x: 1 }]])("are none for %j, which is not a movement", (value) => {
    expect(resolveMotionFrames(value)).toEqual([]);
  });

  it("are drawn between two of them as far as the moment is", () => {
    const frames = resolveMotionFrames([{ at: 0, x: 0, opacity: 0 }, { at: 0.5, x: 10, opacity: 1 }, { at: 1, x: 30, opacity: 0 }]);
    expect(frameAt(frames, 0.25)).toMatchObject({ x: 5, opacity: 0.5 });
    expect(frameAt(frames, 0.75)).toMatchObject({ x: 20, opacity: 0.5 });
    expect(frameAt(frames, 1)).toMatchObject({ x: 30, opacity: 0 });
    // Before the first moment and after the last one, the movement holds still.
    expect(frameAt(resolveMotionFrames([{ at: 0.4, x: 8 }, { at: 0.6, x: 9 }]), 0.1)).toMatchObject({ x: 8 });
  });
});

describe("a layer of the background with frames of its own", () => {
  const background = (layer: object) => resolveThemeBackground({
    theme: { id: "mine", backgroundEffects: { enabled: true, layers: [{ id: "one", kind: "stars", opacity: 0.5, rotation: 10, ...layer }] } } as unknown as ThemeTemplate,
  })!.layers[0];

  it("moves as they say, in the place of its travel", () => {
    const layer = background({ frames: [{ at: 0, x: -10 }, { at: 0.5, y: 4, rotate: 90, scale: 2 }, { at: 1, x: 10, opacity: 0 }] });
    expect(particleKeyframes(layer)).toEqual([
      { offset: 0, transform: "translate(-10vw, 0vh) rotate(10deg) scale(1)", opacity: 0.5 },
      { offset: 0.5, transform: "translate(0vw, 4vh) rotate(100deg) scale(2)", opacity: 0.5 },
      { offset: 1, transform: "translate(10vw, 0vh) rotate(10deg) scale(1)", opacity: 0 },
    ]);
  });

  it("holds its first and its last frame when they are not at the two ends", () => {
    const layer = background({ frames: [{ at: 0.2, x: 1 }, { at: 0.8, x: 2 }] });
    expect(particleKeyframes(layer).map(frame => frame.offset)).toEqual([0, 0.2, 0.8, 1]);
  });

  it("stands still where its frames have it at the moment of each element", () => {
    const layer = background({ frames: [{ at: 0, x: 0 }, { at: 1, x: 40 }] });
    const particle = { id: "p", x: 1, y: 2, size: 3, color: "#fff", duration: 10, phase: 0.5, text: "" };
    expect(particleStyle(particle as never, layer).transform).toBe("translate(20vw, 0vh) rotate(10deg) scale(1)");
  });

  it("moves with its travel when it has none", () => {
    const layer = background({});
    expect(layer.frames).toEqual([]);
    expect(particleKeyframes(layer).length).toBeGreaterThan(100);
    expect(particleKeyframes(layer)[0].transform).toBe("translate(0vw, -55vh) rotate(10deg)");
  });
});

describe("how the containers of a page enter", () => {
  const entrance = (containers: unknown) => containerEntrance({ animations: { containers } } as unknown as ThemeTemplate);

  it.each([undefined, null, "rise", {}, { enabled: false, effect: "rise" }, { effect: "rise" }])("is nothing for %j", (value) => {
    expect(entrance(value)).toBeNull();
  });

  it("is one of the effects a cover has, at the pace the theme says", () => {
    const rise = entrance({ enabled: true, effect: "rise", duration: 0.8, delay: 0.1, distance: 40, ease: "linear" })!;
    expect(rise.keyframes).toMatch(/^@keyframes [\w-]+ \{ 0% \{ opacity: 0; transform: translate\(0px, 40px\) rotate\(0deg\) scale\(1\); \} \}$/);
    expect(rise.animation).toMatch(/^[\w-]+ 0\.8s linear 0\.1s backwards$/);
    expect(entrance({ enabled: true, effect: "slide", distance: 10 })!.keyframes).toContain("translate(-10px, 0px)");
    expect(entrance({ enabled: true, effect: "zoom", distance: 20 })!.keyframes).toContain("scale(0.8)");
    expect(entrance({ enabled: true, effect: "fade" })!.keyframes).toContain("opacity: 0; transform: translate(0px, 0px)");
  });

  it("is what its own frames say when it has them, and ends where the container stands", () => {
    const own = entrance({ enabled: true, frames: [{ at: 0, x: -50, opacity: 0 }, { at: 0.6, x: 8 }] })!;
    expect(own.keyframes).toContain("0% { opacity: 0; transform: translate(-50px, 0px) rotate(0deg) scale(1); } 60% { opacity: 1; transform: translate(8px, 0px)");
    expect(own.keyframes).not.toContain("100%");
  });

  it("starts what it does not say as a site starts it, and keeps every number within what can be seen", () => {
    const { animation } = entrance({ enabled: true, effect: "spin", duration: 999, delay: -4, ease: "bouncy" })!;
    expect(animation).toMatch(/^[\w-]+ 5s cubic-bezier\(0\.22, 1, 0\.36, 1\) 0s backwards$/);
  });

  it("has a name of its own for each movement, so one that changes is played again", () => {
    const nameOf = (value: object): string => entrance({ enabled: true, ...value })!.animation.split(" ")[0];
    expect(nameOf({ effect: "rise" })).not.toBe(nameOf({ effect: "zoom" }));
    expect(nameOf({ effect: "rise", distance: 10 })).not.toBe(nameOf({ effect: "rise", distance: 11 }));
    expect(nameOf({ effect: "rise" })).toBe(nameOf({ effect: "rise" }));
  });
});
