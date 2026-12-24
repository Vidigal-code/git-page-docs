import type { MotionFrame, ResolvedMotionFrame } from "./theme-motion";

/** What a layer of the background draws. */
export const THEME_BACKGROUND_KINDS = ["stars", "streaks", "matrix", "orbs", "grid", "waves"] as const;
export type ThemeBackgroundKind = (typeof THEME_BACKGROUND_KINDS)[number];

export interface BackgroundRange {
  min: number;
  max: number;
}

export interface BackgroundVector {
  x: number;
  y: number;
}

export interface ThemeBackgroundLayer {
  id: string;
  kind: ThemeBackgroundKind;
  count?: number;
  colors?: string[];
  opacity?: number;
  size?: Partial<BackgroundRange>;
  duration?: Partial<BackgroundRange>;
  travel?: Partial<BackgroundVector>;
  blur?: number;
  glow?: number;
  rotation?: number;
  depth?: number;
  length?: number;
  characters?: string;
  rows?: number;
  seed?: number;
  position?: Partial<BackgroundVector>;
  /** A movement written by hand, in place of the travel of the layer. */
  frames?: MotionFrame[];
}

export interface ThemeBackgroundConfig {
  enabled?: boolean;
  surface?: string;
  opacity?: number;
  animation?: { enabled?: boolean; speed?: number };
  parallax?: { enabled?: boolean; pointer?: number; scroll?: number };
  performance?: { mode?: "auto" | "full" };
  accessibility?: { reducedMotion?: "static" | "hide"; showPauseButton?: boolean };
  layers?: ThemeBackgroundLayer[];
}

export interface SiteBackgroundEffectsConfig {
  enabled?: boolean;
  overrides?: ThemeBackgroundConfig;
  themes?: Record<string, ThemeBackgroundConfig>;
}

export interface ResolvedThemeBackgroundLayer extends Required<ThemeBackgroundLayer> {
  size: BackgroundRange;
  duration: BackgroundRange;
  travel: BackgroundVector;
  position: BackgroundVector;
  /** Empty for a layer that moves with its travel. */
  frames: ResolvedMotionFrame[];
}

export interface ResolvedThemeBackground {
  enabled: true;
  surface: string;
  opacity: number;
  animation: { enabled: boolean; speed: number };
  parallax: { enabled: boolean; pointer: number; scroll: number };
  performance?: { mode: "auto" | "full" };
  accessibility: { reducedMotion: "static" | "hide"; showPauseButton: boolean };
  layers: ResolvedThemeBackgroundLayer[];
}
