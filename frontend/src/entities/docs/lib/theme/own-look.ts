import { readableTextColor, rgbChannels } from "@/shared/lib/color-contrast";
import type { ThemeTemplate } from "../../model/types";
import { isRecord } from "../config/config-value-reader";
import { styleValue, type StyleKind } from "../container-mode/style-value";
import { FIRST_LISTS, THEME_BASELINE } from "./theme-baseline";

type Said = string | undefined;

/** An option of a theme the page has a look of its own for, which is drawn only when the theme says something else. */
interface OwnOption {
  /** Where a template says it. */
  path: readonly string[];
  kind: StyleKind;
  variable: string;
  /** What says nothing new: what the official themes have, as it is or out of the palette of the theme. */
  shared: (theme: ThemeTemplate) => readonly Said[];
}

const { typography, components, animations } = THEME_BASELINE;

const always = (value: string) => (): readonly Said[] => [value];

/** The primary color of a theme, as the official ones draw with it what is pointed at and what has the focus. */
const primaryAt = (alpha: number, before = "") => ({ colors }: ThemeTemplate): readonly Said[] => {
  const channels = rgbChannels(colors?.primary);
  return [channels && `${before}rgba(${channels}, ${alpha})`];
};

/** The background the first versions gave to every list, for a theme that has its lists of them: another one that asks for that color is drawn with it. */
const firstListBackground = ({ components: { select } = {} }: Partial<ThemeTemplate>): readonly Said[] => {
  const lines: ReadonlySet<Said> = new Set([...FIRST_LISTS.hoverBorderColors, ...FIRST_LISTS.focusBorderColors, ...FIRST_LISTS.focusGlows]);
  return [select?.hoverBorderColor, select?.focusBorderColor, select?.focusGlow].some((said) => lines.has(said)) ? [FIRST_LISTS.backgroundColor] : [];
};

const FOOTER_BACKGROUND = "--theme-footer-background";
const CARD_PADDING = "--theme-card-padding";
const SELECT_ALIGN = "--theme-select-align";
const LARGE_TEXT = "--theme-font-size-large";
const TITLE_TEXT = "--theme-font-size-xlarge";
const FOCUS_GLOW = "--theme-select-focus-glow";
const CHECKBOX_BORDER = "--theme-checkbox-border";
const CHECKBOX_LINE = "1px solid";

const OWN_OPTIONS: readonly OwnOption[] = [
  { path: ["typography", "fontFamily"], kind: "font", variable: "--theme-font-family", shared: always(typography.fontFamily) },
  { path: ["typography", "fontSize", "small"], kind: "length", variable: "--theme-font-size-small", shared: always(typography.fontSize.small) },
  { path: ["typography", "fontSize", "base"], kind: "length", variable: "--theme-font-size-base", shared: always(typography.fontSize.base) },
  { path: ["typography", "fontSize", "medium"], kind: "length", variable: "--theme-font-size-medium", shared: always(typography.fontSize.medium) },
  { path: ["typography", "fontSize", "large"], kind: "length", variable: LARGE_TEXT, shared: always(typography.fontSize.large) },
  { path: ["typography", "fontSize", "xlarge"], kind: "length", variable: TITLE_TEXT, shared: always(typography.fontSize.xlarge) },
  { path: ["components", "header", "height"], kind: "length", variable: "--theme-header-height", shared: always(components.header.height) },
  { path: ["components", "footer", "height"], kind: "length", variable: "--theme-footer-height", shared: always(components.footer.height) },
  // The page has always drawn its footer as its header.
  { path: ["components", "footer", "backgroundColor"], kind: "paint", variable: FOOTER_BACKGROUND, shared: (theme) => [theme.components?.header?.backgroundColor] },
  { path: ["components", "footer", "borderTop"], kind: "border", variable: "--theme-footer-border", shared: (theme) => [theme.components?.header?.borderBottom] },
  { path: ["components", "card", "padding"], kind: "lengths", variable: CARD_PADDING, shared: always(components.card.padding) },
  { path: ["components", "button", "padding"], kind: "lengths", variable: "--theme-button-padding", shared: always(components.button.padding) },
  { path: ["components", "select", "padding"], kind: "lengths", variable: "--theme-select-padding", shared: always(components.select.padding) },
  { path: ["components", "select", "backgroundColor"], kind: "paint", variable: "--theme-select-background", shared: (theme) => [theme.colors?.cardBackground, theme.colors?.background, ...firstListBackground(theme)] },
  { path: ["components", "select", "textAlign"], kind: "alignment", variable: SELECT_ALIGN, shared: always(components.select.textAlign) },
  { path: ["components", "select", "iconColor"], kind: "color", variable: "--theme-select-icon", shared: ({ colors }) => [colors?.secondary] },
  { path: ["components", "select", "hoverBorderColor"], kind: "color", variable: "--theme-select-hover-border", shared: (theme) => [...primaryAt(0.7)(theme), ...FIRST_LISTS.hoverBorderColors] },
  { path: ["components", "select", "focusBorderColor"], kind: "color", variable: "--theme-select-focus-border", shared: (theme) => [...primaryAt(0.85)(theme), ...FIRST_LISTS.focusBorderColors] },
  { path: ["components", "select", "focusGlow"], kind: "shadow", variable: FOCUS_GLOW, shared: (theme) => [...primaryAt(0.18, "0 0 0 4px ")(theme), ...FIRST_LISTS.focusGlows] },
  { path: ["animations", "transitionDuration"], kind: "time", variable: "--theme-transition", shared: always(animations.transitionDuration) },
];

/** The box of a task of a list. It is drawn by the browser until a theme says one thing of it that is its own, and then all of it by the page. */
const CHECKBOX_OPTIONS: readonly OwnOption[] = [
  { path: ["components", "checkbox", "width"], kind: "length", variable: "--theme-checkbox-width", shared: always(components.checkbox.width) },
  { path: ["components", "checkbox", "height"], kind: "length", variable: "--theme-checkbox-height", shared: always(components.checkbox.height) },
  { path: ["components", "checkbox", "borderRadius"], kind: "lengths", variable: "--theme-checkbox-radius", shared: always(components.checkbox.borderRadius) },
  { path: ["components", "checkbox", "accentColor"], kind: "color", variable: "--theme-checkbox-accent", shared: ({ colors }) => [colors?.primary] },
  { path: ["components", "checkbox", "checkMarkColor"], kind: "color", variable: "--theme-checkbox-mark", shared: ({ colors }) => [colors?.background] },
  { path: ["components", "checkbox", "borderColor"], kind: "color", variable: CHECKBOX_BORDER, shared: ({ colors, mode }) => [colors?.cardBorder, mode === "light" ? "#CBD5E1" : "#475569"] },
  { path: ["components", "checkbox", "hoverBorderColor"], kind: "color", variable: "--theme-checkbox-hover-border", shared: ({ colors, mode }) => [colors?.primary, mode === "light" ? "rgba(8, 145, 178, 0.7)" : "rgba(34, 211, 238, 0.75)"] },
];
const CHECKBOX_DRAWN: Readonly<Record<string, string>> = { "--theme-checkbox-appearance": "none", "--theme-checkbox-content": '""' };

const HEADING_2 = "--theme-heading-2";
const SMALL_CARD_PADDING = "--theme-card-padding-small";
/** The room a card has on a small screen, which a theme can only make smaller. */
const SMALL_CARD_ROOM = "16px";
const FOOTER_TEXTS = { textSecondary: "--theme-footer-text", secondary: "--theme-footer-link" } as const;
const SELECT_JUSTIFY = "--theme-select-justify";
const JUSTIFICATIONS: Readonly<Record<string, string>> = { left: "flex-start", center: "center", right: "flex-end" };
const TITLE_TYPING = "--theme-title-typing";
const TITLE_TYPING_DURATION = "1.1s";
const BUTTON_GLOW = "--button-glow";
const HALO = "0 0 18px color-mix(in srgb, var(--primary) 35%, transparent)";

/** What a theme says of an option, when it can be drawn as it is written. */
function saidOf(theme: ThemeTemplate, { path, kind }: OwnOption): Said {
  const value = path.reduce<unknown>((current, step) => (isRecord(current) ? current[step] : undefined), theme);
  // The name of a typeface needs no quotes, and a value with quotes could write more than one.
  const text = kind === "font" && typeof value === "string" ? value.replaceAll(/["']/g, "") : value;
  return styleValue(kind, text) ?? undefined;
}

const plain = (value: string): string => value.toLowerCase().replaceAll(/[\s"']/g, "");
const isShared = (said: string, shared: readonly Said[]): boolean => shared.some((value) => value !== undefined && plain(value) === plain(said));

function ownValues(theme: ThemeTemplate, options: readonly OwnOption[]): Record<string, string> {
  return Object.fromEntries(options.flatMap((option) => {
    const said = saidOf(theme, option);
    return said === undefined || isShared(said, option.shared(theme)) ? [] : [[option.variable, said]];
  }));
}

/** The second level of the headings stands between the two sizes a theme says, as far as it always did. */
function headings(own: Readonly<Record<string, string>>): Record<string, string> {
  if (!own[LARGE_TEXT] && !own[TITLE_TEXT]) return {};
  const large = own[LARGE_TEXT] ?? typography.fontSize.large;
  return { [HEADING_2]: `calc(${large} + (${own[TITLE_TEXT] ?? typography.fontSize.xlarge} - ${large}) / 3)` };
}

/** The room of a card on a small screen: what the theme says, up to what there is there. A room worked out by a function keeps the one of the page. */
function smallCard(own: Readonly<Record<string, string>>): Record<string, string> {
  const padding = own[CARD_PADDING];
  if (!padding || padding.includes("(")) return {};
  return { [SMALL_CARD_PADDING]: padding.split(/\s+/).map((side) => (side === "0" ? side : `min(${side}, ${SMALL_CARD_ROOM})`)).join(" ") };
}

/** The texts of a footer with a background of its own, in the colors of the theme that are read on it. */
function footerTexts(own: Readonly<Record<string, string>>, { colors }: ThemeTemplate): Record<string, string> {
  const background = own[FOOTER_BACKGROUND];
  if (!background) return {};
  return Object.fromEntries(Object.entries(FOOTER_TEXTS).flatMap(([name, variable]) => {
    const color = colors?.[name];
    return color ? [[variable, readableTextColor(color, background)]] : [];
  }));
}

function checkbox(theme: ThemeTemplate): Record<string, string> {
  if (Object.keys(ownValues(theme, CHECKBOX_OPTIONS)).length === 0) return {};
  const drawn = CHECKBOX_OPTIONS.flatMap((option) => {
    const value = saidOf(theme, option) ?? option.shared(theme).find((shared) => shared !== undefined);
    if (value === undefined) return [];
    return [[option.variable, option.variable === CHECKBOX_BORDER ? `${CHECKBOX_LINE} ${value}` : value]];
  });
  return { ...CHECKBOX_DRAWN, ...Object.fromEntries(drawn) };
}

/** What lights up around a control that is pointed at. The official dark themes ask for it and the light ones do not, and both have always been drawn with their ring. */
function glow({ mode, animations: said, components: drawn }: ThemeTemplate): Record<string, string> {
  if (mode !== "light" && said?.enableGlow === false) return { [BUTTON_GLOW]: "none", [FOCUS_GLOW]: "none" };
  if (mode === "light" && said?.enableGlow === true) return { [BUTTON_GLOW]: [drawn?.button?.hoverGlow, HALO].filter(Boolean).join(", ") };
  return {};
}

/** The variables a theme is drawn with besides its palette: only the ones it says something of its own of. */
export function toOwnLookCssVars(theme: ThemeTemplate): Record<string, string> {
  const own = ownValues(theme, OWN_OPTIONS);
  return {
    ...own,
    ...headings(own),
    ...smallCard(own),
    ...footerTexts(own, theme),
    ...(own[SELECT_ALIGN] ? { [SELECT_JUSTIFY]: JUSTIFICATIONS[own[SELECT_ALIGN]] } : {}),
    ...checkbox(theme),
    ...glow(theme),
    ...(theme.animations?.enableTypingEffect === true ? { [TITLE_TYPING]: TITLE_TYPING_DURATION } : {}),
  };
}
