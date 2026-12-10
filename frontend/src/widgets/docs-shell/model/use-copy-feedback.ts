"use client";

import { useEffect, useRef, useState } from "react";
import { copyText } from "@/shared/lib/text-file-actions";

const COPY_FEEDBACK_MS = 2000;

export type CopyState = "idle" | "copied" | "error";

/** Copy state that returns to idle shortly after the feedback is shown. */
export function useCopyFeedback(): { state: CopyState; copy: (text: string) => Promise<void> } {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const copy = async (text: string) => {
    setState(await copyText(text) ? "copied" : "error");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), COPY_FEEDBACK_MS);
  };
  return { state, copy };
}
