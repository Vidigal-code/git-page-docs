import type { MermaidTheme } from "./render-mermaid";

/** Layout tokens the diagram palette is built from. */
const TOKENS = {
  surface: "--card-background",
  page: "--background",
  text: "--text",
  mutedText: "--text-secondary",
  accent: "--primary",
  border: "--card-border",
} as const;

type Palette = Partial<Record<keyof typeof TOKENS, string>>;

/** Colors the diagram library can compute with; gradients and references are left out. */
const SOLID_COLOR = /^(#[\da-f]{3,8}|(?:rgb|hsl)a?\([^()]+\))$/i;

function readPalette(element: Element): Palette {
  const style = getComputedStyle(element);
  const palette: Palette = {};
  for (const [name, token] of Object.entries(TOKENS) as [keyof typeof TOKENS, string][]) {
    const value = style.getPropertyValue(token).trim();
    if (SOLID_COLOR.test(value)) palette[name] = value;
  }
  return palette;
}

/**
 * Diagram theme from the active layout's colors, read from `element`. A layout
 * whose cards are not one solid color lends the diagram its page color instead.
 * Falls back to the library's own light or dark theme when the layout does not
 * give solid colors for a surface, the text and the accent.
 */
export function resolveMermaidTheme(element: Element | null, isDarkMode: boolean): MermaidTheme {
  const fallback: MermaidTheme = { theme: isDarkMode ? "dark" : "default" };
  if (!element) return fallback;
  const { page, text, mutedText, accent, border, surface = page } = readPalette(element);
  if (!surface || !text || !accent) return fallback;
  return {
    theme: "base",
    themeVariables: {
      darkMode: isDarkMode,
      background: surface,
      mainBkg: surface,
      primaryColor: surface,
      primaryTextColor: text,
      primaryBorderColor: accent,
      secondaryColor: page ?? surface,
      secondaryTextColor: text,
      secondaryBorderColor: border ?? accent,
      tertiaryColor: page ?? surface,
      tertiaryTextColor: text,
      tertiaryBorderColor: border ?? accent,
      lineColor: mutedText ?? text,
      textColor: text,
      titleColor: text,
      // One background color for the whole diagram: groups are outlined, never filled.
      edgeLabelBackground: page ?? surface,
      clusterBkg: "transparent",
      clusterBorder: border ?? accent,
      noteBkgColor: page ?? surface,
      noteTextColor: text,
      noteBorderColor: border ?? accent,
      actorBkg: surface,
      actorBorder: accent,
      actorTextColor: text,
      signalColor: mutedText ?? text,
      signalTextColor: text,
      labelBoxBkgColor: surface,
      labelBoxBorderColor: accent,
      labelTextColor: text,
      loopTextColor: text,
      activationBkgColor: page ?? surface,
      activationBorderColor: accent,
    },
  };
}
