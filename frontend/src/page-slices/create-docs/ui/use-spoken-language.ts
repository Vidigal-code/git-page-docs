"use client";

import { useState } from "react";
import { DEFAULT_STUDIO_LANGUAGE, studioLanguage } from "../content";

/**
 * The language the studio speaks: the one of the documentation it shows, or,
 * while that is one the studio has no texts in, the last one it spoke.
 */
export function useSpokenLanguage(language: string): string {
  const known = studioLanguage(language);
  const [spoken, setSpoken] = useState(known ?? DEFAULT_STUDIO_LANGUAGE);
  if (known !== null && known !== spoken) setSpoken(known);
  return known ?? spoken;
}
