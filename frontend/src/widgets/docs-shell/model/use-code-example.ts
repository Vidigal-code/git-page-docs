"use client";

import { useState } from "react";
import type { CodeDocument } from "@/entities/docs";

export interface CodeExample {
  source: string;
  input: string;
  /** What the program should print, as the author or the reader wrote it; undefined when nothing is expected. */
  expected: string | undefined;
  setSource: (source: string) => void;
  setInput: (input: string) => void;
  setExpected: (expected: string) => void;
  /** The program or its input is not the original: the steps written for them no longer apply. */
  programChanged: boolean;
  /** The program, its input or its expected output is not the original. */
  edited: boolean;
  /** Brings the program, its input and its expected output back as the author wrote them. */
  restore: () => void;
}

/** The example as the reader sees it: the one of the author until something of it is rewritten. */
export function useCodeExample(document: CodeDocument): CodeExample {
  const originalExpected = document.output ?? "";
  const [source, setSource] = useState(document.source);
  const [input, setInput] = useState(document.input);
  const [expectedText, setExpectedText] = useState(originalExpected);
  const programChanged = source !== document.source || input !== document.input;

  return {
    source,
    input,
    expected: expectedText === "" ? undefined : expectedText,
    setSource,
    setInput,
    setExpected: setExpectedText,
    programChanged,
    edited: programChanged || expectedText !== originalExpected,
    restore: () => {
      setSource(document.source);
      setInput(document.input);
      setExpectedText(originalExpected);
    },
  };
}
