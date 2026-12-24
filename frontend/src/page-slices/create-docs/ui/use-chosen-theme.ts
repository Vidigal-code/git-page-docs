import { useEffect, useState } from "react";
import type { LayoutItem } from "@/entities/docs";
import { openTheme } from "./browser";

/**
 * Chooses a theme for the page as its reader does, once the documentation that
 * has it is drawn: a theme that was just made is not among the ones the page
 * knows until then. What the reader chooses afterwards stays.
 */
export function useChosenTheme(layouts: readonly LayoutItem[] | undefined): (id: string) => void {
  const [wanted, setWanted] = useState<string | null>(null);

  useEffect(() => {
    const layout = layouts?.find(candidate => candidate.id === wanted);
    if (!layout) return;
    openTheme(layout.id, layout.mode);
    setWanted(null);
  }, [layouts, wanted]);

  return setWanted;
}
