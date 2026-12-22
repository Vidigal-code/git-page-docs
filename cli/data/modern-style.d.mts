/** One group of the Modern container style: its measures, colors and switches by name. */
export type ModernStyleGroupDefaults = Record<string, string | boolean>;

/** What the Modern container style starts as, one group for each part of the page. */
export declare function getModernStyleDefaults(): Record<string, ModernStyleGroupDefaults>;
