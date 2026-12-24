/**
 * What the official themes say of the measures and the texts of a page. The
 * page has always drawn these with a look of its own, close to what is said
 * here, so a theme that says the same keeps that look; one that says something
 * else is drawn with what it says.
 */
export const THEME_BASELINE = {
  typography: {
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, Helvetica, Arial, sans-serif",
    fontSize: { small: "0.875rem", base: "1rem", medium: "1.125rem", large: "1.25rem", xlarge: "2rem" },
  },
  components: {
    header: { height: "80px" },
    footer: { height: "60px" },
    card: { padding: "24px" },
    button: { padding: "10px 18px" },
    select: { padding: "10px 40px 10px 16px", textAlign: "center" },
    checkbox: { width: "20px", height: "20px", borderRadius: "6px" },
  },
  animations: { enableTypingEffect: false, transitionDuration: "0.22s" },
} as const;

/**
 * What every official theme of the versions 0.0.1 to 0.0.3 said of its lists,
 * whatever its colors were. The layouts a site wrote with them still say it,
 * and are drawn as they always were.
 */
export const FIRST_LISTS = {
  backgroundColor: "#0F172A",
  hoverBorderColors: ["rgba(34, 211, 238, 0.7)", "rgba(8, 145, 178, 0.7)"],
  focusBorderColors: ["rgba(124, 58, 237, 0.8)", "rgba(109, 40, 217, 0.8)"],
  focusGlows: ["0 0 0 4px rgba(124, 58, 237, 0.18)", "0 0 0 4px rgba(109, 40, 217, 0.15)"],
} as const;
