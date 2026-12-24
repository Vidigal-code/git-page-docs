import { useState } from "react";
import type { LayoutItem } from "@/entities/docs";
import type { Part, PartRef } from "../model/parts";
import { themeOf } from "../model/themes";
import { useChosenTheme } from "./use-chosen-theme";

export interface ThemeEditing {
  /** The theme the page is drawn with while one is edited: the one whose file is in front. Undefined while none is. */
  shownThemeId: string | undefined;
  /** Told which file of the edited part is in front. */
  onSheet: (path: string) => void;
  /** Leaves the page with a theme, as if its reader had chosen it. */
  chooseTheme: (id: string) => void;
}

/** What the page is drawn with while themes are made and edited: the one being edited, and then the one that was made or saved. */
export function useThemeEditing(layouts: readonly LayoutItem[] | undefined, editor: { ref: PartRef; part: Part } | null): ThemeEditing {
  const chooseTheme = useChosenTheme(layouts);
  const [sheet, setSheet] = useState("");
  const isThemeEdited = editor?.ref.kind === "theme";
  // An editor that just opened has not told its file yet: until it does, the theme that was asked for is the one in front.
  const path = editor?.part.documents.some(document => document.path === sheet) ? sheet : editor?.part.documents[0]?.path;
  return { shownThemeId: isThemeEdited && path !== undefined ? themeOf(path) : undefined, onSheet: setSheet, chooseTheme };
}
