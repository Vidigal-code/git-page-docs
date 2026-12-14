import { describe, expect, it } from "vitest";
import { loadHomeDocument } from "@/entities/docs/lib/home/load-home-document";
import { DEFAULT_HOME_MOTION, parseHomeConfig } from "@/entities/docs/lib/home/parse-home-config";

const FOLDER = "docs/en/home";

function load(name: string, text: string) {
  return loadHomeDocument(`${FOLDER}/${name}`, async (path) => (path === `${FOLDER}/${name}` ? text : null), (path) => path, (_provider, url) => url);
}

describe("cover motion", () => {
  it("rises softly into place unless the cover says otherwise", () => {
    expect(parseHomeConfig({}).motion).toEqual(DEFAULT_HOME_MOTION);
    expect(DEFAULT_HOME_MOTION).toEqual({ enabled: true, effect: "rise", duration: 0.45, delay: 0, stagger: 0.08, distance: 12, ease: "soft", once: true, amount: 0.15, hoverLift: 2, pressScale: 0.97 });
  });

  it("is turned on and off with true and false, as it always was", () => {
    expect(parseHomeConfig({ motion: false }).motion).toEqual({ ...DEFAULT_HOME_MOTION, enabled: false });
    expect(parseHomeConfig({ motion: true }).motion).toEqual(DEFAULT_HOME_MOTION);
  });

  it("reads every value of the motion, and keeps the default of the ones it does not name", () => {
    const { motion, issues } = parseHomeConfig({ motion: { effect: "zoom", duration: 0.8, delay: 0.2, stagger: 0, distance: 30, ease: "easeInOut", once: false, amount: 0.5, hoverLift: 6, pressScale: 0.9 } });
    const partial = parseHomeConfig({ motion: { effect: "fade" } });

    expect(motion).toEqual({ enabled: true, effect: "zoom", duration: 0.8, delay: 0.2, stagger: 0, distance: 30, ease: "easeInOut", once: false, amount: 0.5, hoverLift: 6, pressScale: 0.9 });
    expect(issues).toEqual([]);
    expect(partial.motion).toEqual({ ...DEFAULT_HOME_MOTION, effect: "fade" });
  });

  it("keeps its defaults and says which values are wrong", () => {
    const { motion, issues } = parseHomeConfig({ motion: { enabled: "yes", effect: "spin", duration: 60, distance: -1, ease: "bounce", amount: 2, pressScale: "small" } });

    expect(motion).toEqual(DEFAULT_HOME_MOTION);
    expect(issues).toEqual([
      '"motion.enabled" must be true or false',
      '"motion.effect" must be one of rise, fade, slide, zoom',
      '"motion.duration" must be a number from 0 to 5',
      '"motion.distance" must be a number from 0 to 200',
      '"motion.ease" must be one of soft, linear, easeIn, easeOut, easeInOut',
      '"motion.amount" must be a number from 0 to 1',
      '"motion.pressScale" must be a number from 0.5 to 1',
    ]);
  });

  it("says when the motion is neither true, false nor an object", () => {
    const { motion, issues } = parseHomeConfig({ motion: "fast" });

    expect(motion).toEqual(DEFAULT_HOME_MOTION);
    expect(issues).toEqual(['"motion" must be true, false or an object']);
  });

  it("lets a section move its own way, starting from the motion of the cover", () => {
    const { sections, issues } = parseHomeConfig({
      motion: { effect: "fade", duration: 1 },
      sections: [
        { type: "text", title: "Same as the cover" },
        { type: "text", title: "Slides", motion: { effect: "slide", distance: 40 } },
        { type: "text", title: "Still", motion: false },
      ],
    });

    expect(sections[0].motion).toBeUndefined();
    expect(sections[1].motion).toEqual({ ...DEFAULT_HOME_MOTION, effect: "slide", duration: 1, distance: 40 });
    expect(sections[2].motion).toEqual({ ...DEFAULT_HOME_MOTION, effect: "fade", duration: 1, enabled: false });
    expect(issues).toEqual([]);
  });

  it("names the section whose motion is wrong", () => {
    const { issues } = parseHomeConfig({ sections: [{ type: "text", title: "Why", motion: { effect: "spin" } }] });

    expect(issues).toEqual(['"sections[0].motion.effect" must be one of rise, fade, slide, zoom']);
  });

  it("loads the same motion from JSON and from XML", async () => {
    const expected = { ...DEFAULT_HOME_MOTION, effect: "slide", duration: 0.6, once: false };
    const json = await load("home.json", JSON.stringify({ motion: { effect: "slide", duration: 0.6, once: false }, sections: [{ type: "text", title: "Why", motion: { effect: "zoom" } }] }));
    const xml = await load("home.xml", '<home><motion effect="slide" duration="0.6" once="false"/><section type="text" title="Why"><motion effect="zoom"/></section></home>');
    const off = await load("home.xml", '<home motion="false"/>');

    expect(json.motion).toEqual(expected);
    expect(xml.motion).toEqual(expected);
    expect(xml.sections).toEqual(json.sections);
    expect(json.sections[0].motion).toEqual({ ...expected, effect: "zoom" });
    expect(off.motion).toEqual({ ...DEFAULT_HOME_MOTION, enabled: false });
    expect([...json.issues, ...xml.issues, ...off.issues]).toEqual([]);
  });
});
