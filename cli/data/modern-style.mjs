/**
 * What the Modern container style starts as: every measure, color and switch
 * of the look, one group for each part of the page. A site changes any of them
 * under `site.containerMode.modern`. The colors name the palette of the theme,
 * so the look follows the theme the reader chooses.
 *
 * The page is the surface the theme reads on, and what is written takes the
 * colors the theme makes readable on that surface: its text, its quiet text
 * and its accent. What is read starts as wide as the Classic style has it,
 * with the same room around it, and the menu opens over the page as it does
 * there: a reader who changes the style finds everything in the same place.
 */
const SURFACE = "var(--card-background)";
const TEXT = "var(--markdown-text, var(--text))";
const QUIET_TEXT = "var(--markdown-muted, var(--text-secondary))";
const ACCENT = "var(--markdown-link, var(--primary))";
const HAIRLINE = "var(--card-border)";
const FAINT = "color-mix(in srgb, var(--text) 6%, transparent)";
const LIGHT_SHADOW = "0 1px 2px 0 rgb(0 0 0 / 0.1)";
const RADIUS = "0.4rem";

export function getModernStyleDefaults() {
    return {
        page: {
            background: SURFACE,
            contentMaxWidth: "1200px",
            contentPadding: "24px 18px 80px",
            fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, sans-serif",
            fontSize: "1rem",
            lineHeight: 1.65,
        },
        header: {
            background: SURFACE,
            borderWidth: "1px",
            borderColor: HAIRLINE,
            shadow: LIGHT_SHADOW,
            blur: "0px",
            padding: "0.5rem 18px",
        },
        control: {
            background: "transparent",
            hoverBackground: "color-mix(in srgb, var(--text) 10%, transparent)",
            borderWidth: "0px",
            borderColor: HAIRLINE,
            radius: RADIUS,
        },
        menu: {
            docked: false,
            openOnLoad: true,
            width: "300px",
            background: SURFACE,
            borderWidth: "1px",
            borderColor: HAIRLINE,
            padding: "0.75rem 0.5rem",
            itemPadding: "0.375rem 0.75rem",
            itemRadius: "0.25rem",
            itemGap: "2px",
            itemAlignment: "left",
            itemFontSize: "0.95rem",
            itemFontWeight: 500,
            itemColor: TEXT,
            itemHoverBackground: FAINT,
            itemActiveBackground: FAINT,
            itemActiveColor: ACCENT,
        },
        container: {
            background: "transparent",
            borderWidth: "0px",
            borderColor: HAIRLINE,
            radius: RADIUS,
            shadow: "none",
            padding: "0px",
        },
        surface: {
            background: SURFACE,
            borderWidth: "1px",
            borderColor: HAIRLINE,
            hoverBorderColor: ACCENT,
            radius: RADIUS,
            shadow: LIGHT_SHADOW,
        },
        guide: {
            alignment: "left",
            background: "transparent",
            ruleWidth: "1px",
            ruleColor: HAIRLINE,
            padding: "0.25rem 0 0.25rem 1rem",
            fontSize: "0.8rem",
            linkColor: QUIET_TEXT,
            activeColor: ACCENT,
            activeFontWeight: 600,
            markerWidth: "0px",
        },
        breadcrumb: {
            fontSize: "0.8rem",
            itemPadding: "0.4rem 0.8rem",
            itemRadius: "1.5rem",
            color: TEXT,
            hoverBackground: FAINT,
            activeBackground: FAINT,
            activeColor: ACCENT,
        },
        navigation: {
            background: "transparent",
            borderWidth: "1px",
            borderColor: HAIRLINE,
            hoverBorderColor: ACCENT,
            radius: RADIUS,
            color: TEXT,
            hoverColor: ACCENT,
        },
        heading: {
            fontWeight: 700,
            ruleWidth: "0px",
            ruleColor: HAIRLINE,
            h1Size: "clamp(2rem, 1.4rem + 2.4vw, 3rem)",
            h2Size: "clamp(1.5rem, 1.25rem + 1vw, 2rem)",
            h3Size: "1.5rem",
        },
        link: {
            color: ACCENT,
            decoration: "underline",
            hoverDecoration: "underline",
        },
        code: {
            background: "var(--markdown-code-background, var(--card-background))",
            borderWidth: "1px",
            borderColor: HAIRLINE,
            radius: RADIUS,
        },
        table: {
            borderColor: HAIRLINE,
            stripeBackground: "color-mix(in srgb, var(--text) 4%, transparent)",
            headerBackground: "transparent",
            cellPadding: "0.75rem",
        },
        quote: {
            borderWidth: "2px",
            borderColor: HAIRLINE,
            color: QUIET_TEXT,
        },
        alert: {
            borderWidth: "5px",
            radius: RADIUS,
            padding: "1rem",
            tint: "10%",
            shadow: LIGHT_SHADOW,
        },
        footer: {
            background: "var(--background)",
            borderWidth: "1px",
            borderColor: HAIRLINE,
            // At the sides, the room the header and the page keep: the three end at the same lines.
            padding: "1.5rem 18px",
            color: "var(--text-secondary)",
        },
    };
}
