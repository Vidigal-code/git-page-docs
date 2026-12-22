/**
 * Reads, from the icon library of the viewer, the drawings of the icons a
 * configuration names. Kept with the baselines, they let the viewer draw the
 * icons every site starts with without fetching the families they come from.
 */
import { createRequire } from "node:module";
import path from "node:path";

/** How many letters begin the name of an icon to tell its family: three before two, as `Fa6` comes before `Fa`. */
const FAMILY_LETTERS = [3, 2];
/** A name the library gives an icon: the letters of its family, then a word. */
const ICON_NAME = /^[A-Z][a-z]+\d?[A-Z][A-Za-z\d]*$/;

function stringsIn(value) {
  if (typeof value === "string") return [value];
  if (typeof value !== "object" || value === null) return [];
  return Object.values(value).flatMap(stringsIn);
}

/** An element the library builds for a drawing, as the data it was built from. */
function drawingOf(tag, { children, ...attr }) {
  return { tag, attr, child: [children ?? []].flat().map((child) => drawingOf(child.type, child.props)) };
}

/**
 * The drawing of each icon `site` names, by the name of the icon. A text that
 * is not the name of an icon of the library is left out.
 */
export function readIconDrawings(site, frontendDir) {
  const requireIcons = createRequire(path.join(frontendDir, "package.json"));
  const families = new Set(requireIcons("react-icons/lib").IconsManifest.map(({ id }) => id));
  const familyOf = (name) => FAMILY_LETTERS.map((letters) => name.slice(0, letters).toLowerCase()).find((id) => families.has(id));
  const names = [...new Set(stringsIn(site).filter((text) => ICON_NAME.test(text)))].sort((a, b) => a.localeCompare(b));
  const drawings = {};
  for (const name of names) {
    const family = familyOf(name);
    const icon = family ? requireIcons(`react-icons/${family}`)[name] : undefined;
    if (typeof icon !== "function") continue;
    const { attr, children } = icon({}).props;
    drawings[name] = drawingOf("svg", { ...attr, children });
  }
  return drawings;
}
