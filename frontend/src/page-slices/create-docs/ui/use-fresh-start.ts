import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { clearAddress } from "./browser";

export interface FreshStart {
  /** Which visit of the documentation is drawn: another one each time it starts over. */
  visit: number;
  /** Whether the documentation that starts over is still to be drawn: what is there is of the visit before, and is not to be shown. */
  isAwaited: boolean;
  /** Has the documentation start as on a first visit, in a language. */
  startOver: (language: string) => void;
}

/**
 * Lets another documentation take the place of the one that is shown as if it
 * was opened for the first time: with the theme, the container style and the
 * page it starts with, and with none of what its reader had chosen, opened or
 * closed. `isDrawn` says whether the documentation as it is now is drawn. The
 * page learns of its address after the browser has it, so that is waited for
 * as well: drawn before, the documentation would follow the old one.
 */
export function useFreshStart(isDrawn: boolean): FreshStart {
  const address = useSearchParams().toString();
  const [start, setStart] = useState<{ visit: number; address: string | null }>({ visit: 0, address: null });
  const isAwaited = start.address !== null && !(isDrawn && start.address === address);
  if (start.address !== null && !isAwaited) setStart({ ...start, address: null });

  return {
    visit: start.visit,
    isAwaited,
    startOver: language => setStart({ visit: start.visit + 1, address: clearAddress(language) }),
  };
}
