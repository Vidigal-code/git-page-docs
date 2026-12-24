import { useCallback, useEffect, useState } from "react";
import { getCurrentHeadingHash, openAtHeading } from "@/features/route-guide";

/** A heading its reader asks for. Asked for again it is another one, also when it has the same name. */
export interface SoughtHeading {
  id: string;
}

/**
 * The heading the reader asks for, by a link to it or by the end of the
 * address. One that is asked for together with its page is looked for once
 * that page is drawn, and never in the one being left.
 */
export function useSoughtHeading(): { sought: SoughtHeading | null; seek: (headingId: string | undefined) => void } {
  const [sought, setSought] = useState<SoughtHeading | null>(null);
  const seek = useCallback((headingId: string | undefined) => setSought(headingId ? { id: headingId } : null), []);

  useEffect(() => (sought ? openAtHeading(sought.id) : undefined), [sought]);

  useEffect(() => {
    const follow = (): void => seek(getCurrentHeadingHash());
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [seek]);

  return { sought, seek };
}
