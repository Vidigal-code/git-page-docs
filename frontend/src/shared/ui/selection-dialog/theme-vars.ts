import type { CSSProperties } from "react";

/** Theme tokens the dialog is drawn with. */
const THEME_TOKENS = [
  "--card-background",
  "--card-border",
  "--card-radius",
  "--card-shadow",
  "--button-radius",
  "--text",
  "--text-secondary",
  "--primary",
  "--color-scheme",
] as const;

/**
 * The theme tokens in effect at `element`, to hand to a dialog that is drawn
 * outside it: a token the element does not have is left to the dialog's own.
 */
export function readThemeVars(element: Element): CSSProperties {
  const computed = getComputedStyle(element);
  const entries = THEME_TOKENS.map((token) => [token, computed.getPropertyValue(token).trim()] as const).filter(([, value]) => value !== "");
  return Object.fromEntries(entries) as CSSProperties;
}
