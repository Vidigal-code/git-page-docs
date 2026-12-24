import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import * as feather from "react-icons/fi";
import * as lucide from "react-icons/lu";
import * as material from "react-icons/md";
import * as simpleIcons from "react-icons/si";
import type { IconType } from "react-icons";
import iconsBaseline from "@/shared/config/icons-baseline.json";
import siteBaseline from "@/shared/config/site-baseline.json";
import { resolveReactIconByTag } from "@/shared/lib/react-icon-tag/resolve-react-icon-by-tag";

/** The families the default configuration takes its icons from, by the letters their names begin with. */
const FAMILIES: Readonly<Record<string, Record<string, unknown>>> = { Fi: feather, Lu: lucide, Md: material, Si: simpleIcons };
const ICON_NAME = /^(Fi|Lu|Md|Si)[A-Z]\w*$/;
/** The viewer carries this one itself, in the drawing its sites always had. */
const CARRIED_BY_THE_VIEWER = "SiGoogletranslate";

function stringsIn(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (typeof value !== "object" || value === null) return [];
  return Object.values(value).flatMap(stringsIn);
}

const named = [...new Set(stringsIn(siteBaseline).filter((text) => ICON_NAME.test(text)))].sort((a, b) => a.localeCompare(b));
const fromItsFamily = (name: string) => FAMILIES[name.slice(0, 2)][name] as IconType;
const drawn = (icon: IconType) => renderToStaticMarkup(createElement(icon, { className: "icon", "aria-hidden": true }));

describe("the icons the default configuration names", () => {
  it("are many, of more than one family", () => {
    expect(named.length).toBeGreaterThan(30);
    expect(new Set(named.map((name) => name.slice(0, 2))).size).toBeGreaterThan(1);
  });

  it("have each a drawing kept with the baselines, and no other drawing is kept", () => {
    expect(Object.keys(iconsBaseline).sort((a, b) => a.localeCompare(b))).toEqual(named);
  });

  it.each(named.filter((name) => name !== CARRIED_BY_THE_VIEWER))("%s is drawn as its family draws it", async (name) => {
    const icon = await resolveReactIconByTag(name);

    expect(icon).not.toBeNull();
    expect(icon).not.toBe(fromItsFamily(name));
    expect(drawn(icon as IconType)).toBe(drawn(fromItsFamily(name)));
  });
});
