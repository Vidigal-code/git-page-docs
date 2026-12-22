/**
 * The settings of the Modern container style, under `site.containerMode.modern`:
 * one group for each part of the page, and for each setting the kind of value it
 * takes. A switch (`flag`) and a placement say how the page is laid out; every
 * other setting is given to the stylesheets as a variable named after its group
 * and its key (`header.shadow` is `--modern-header-shadow`).
 */
export const MODERN_STYLE_FIELDS = {
  /** The page behind everything, and the column the content is read in. */
  page: { background: "paint", contentMaxWidth: "length", contentPadding: "lengths", fontFamily: "font", fontSize: "length", lineHeight: "ratio" },
  /** The bar at the top. */
  header: { background: "paint", borderWidth: "length", borderColor: "color", shadow: "shadow", blur: "blur", padding: "lengths" },
  /** The buttons of the header and of a content; `radius` rounds every button and field. */
  control: { background: "paint", hoverBackground: "paint", borderWidth: "length", borderColor: "color", radius: "length" },
  /** The menu of the documentation and its entries. */
  menu: {
    docked: "flag",
    openOnLoad: "flag",
    width: "length",
    background: "paint",
    borderWidth: "length",
    borderColor: "color",
    padding: "lengths",
    itemPadding: "lengths",
    itemRadius: "length",
    itemGap: "length",
    itemAlignment: "alignment",
    itemFontSize: "length",
    itemFontWeight: "weight",
    itemColor: "color",
    itemHoverBackground: "paint",
    itemActiveBackground: "paint",
    itemActiveColor: "color",
  },
  /** What a content is read on. */
  container: { background: "paint", borderWidth: "length", borderColor: "color", radius: "length", shadow: "shadow", padding: "lengths" },
  /** The cards, the lists and the players inside a page. */
  surface: { background: "paint", borderWidth: "length", borderColor: "color", hoverBorderColor: "color", radius: "length", shadow: "shadow" },
  /** The outline of the headings of a page. */
  guide: {
    alignment: "placement",
    background: "paint",
    ruleWidth: "length",
    ruleColor: "color",
    padding: "lengths",
    fontSize: "length",
    linkColor: "color",
    activeColor: "color",
    activeFontWeight: "weight",
    markerWidth: "length",
  },
  /** The way from the home page to the page being read. */
  breadcrumb: { fontSize: "length", itemPadding: "lengths", itemRadius: "length", color: "color", hoverBackground: "paint", activeBackground: "paint", activeColor: "color" },
  /** The buttons that lead to another document or to another page of a container. */
  navigation: { background: "paint", borderWidth: "length", borderColor: "color", hoverBorderColor: "color", radius: "length", color: "color", hoverColor: "color" },
  /** The headings of a document. */
  heading: { fontWeight: "weight", ruleWidth: "length", ruleColor: "color", h1Size: "length", h2Size: "length", h3Size: "length" },
  /** The links of a document. */
  link: { color: "color", decoration: "decoration", hoverDecoration: "decoration" },
  /** The code of a document. */
  code: { background: "paint", borderWidth: "length", borderColor: "color", radius: "length" },
  /** The tables of a document. */
  table: { borderColor: "color", stripeBackground: "paint", headerBackground: "paint", cellPadding: "lengths" },
  /** The quotes of a document. */
  quote: { borderWidth: "length", borderColor: "color", color: "color" },
  /** The notes, tips and warnings of a document. */
  alert: { borderWidth: "length", radius: "length", padding: "lengths", tint: "percentage", shadow: "shadow" },
  /** The bar at the bottom. */
  footer: { background: "paint", borderWidth: "length", borderColor: "color", padding: "lengths", color: "color" },
} as const;

type ModernStyleFields = typeof MODERN_STYLE_FIELDS;

export type ModernStyleGroup = keyof ModernStyleFields;

/** What a setting holds: a measure, a color, a switch and so on. */
export type ModernStyleKind = { [Group in ModernStyleGroup]: ModernStyleFields[Group][keyof ModernStyleFields[Group]] }[ModernStyleGroup];

/** A switch is on or off, a line height and a weight are numbers, and anything else is written as a stylesheet writes it. */
type ModernStyleValue<Kind> = Kind extends "flag" ? boolean : Kind extends "ratio" | "weight" ? number : string;

export type ModernStyleSettings = {
  [Group in ModernStyleGroup]?: { [Field in keyof ModernStyleFields[Group]]?: ModernStyleValue<ModernStyleFields[Group][Field]> };
};
