"use client";

import { useEffect, useState } from "react";
import { readJsonContextFile, type JsonContextFileState } from "./read-json-context-file";

const LOADING: JsonContextFileState = { status: "loading" };
const MISSING: JsonContextFileState = { status: "missing" };

/**
 * The JSON context at an address, fetched once for as long as the address
 * stays. Without an address there is no file to ask for: it is missing.
 */
export function useJsonContextFile(address: string | undefined, fetchFile?: typeof fetch): JsonContextFileState {
  const [loaded, setLoaded] = useState<{ address: string; state: JsonContextFileState }>();

  useEffect(() => {
    if (!address) return undefined;
    const request = new AbortController();
    readJsonContextFile(address, fetchFile, request.signal).then(
      (state) => {
        if (!request.signal.aborted) setLoaded({ address, state });
      },
      () => {
        // The reader left before the file arrived: there is nobody to tell.
      },
    );
    return () => request.abort();
  }, [address, fetchFile]);

  if (!address) return MISSING;
  return loaded?.address === address ? loaded.state : LOADING;
}
