import type { Project } from "./project";

/** A file as a documentation keeps it: a text, or bytes. */
type FileBody = Project[string];

/**
 * What a browser is told the bytes of a file are, by the extension of the
 * file: only what it shows or plays without running anything of the file.
 */
const INERT_MEDIA_TYPES: Readonly<Record<string, string>> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  avif: "image/avif",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  ogg: "audio/ogg",
  m4a: "audio/mp4",
  mp4: "video/mp4",
  webm: "video/webm",
  vtt: "text/vtt",
};
/** Bytes to be saved: a browser sent to them shows nothing and runs nothing. */
const BYTES_TYPE = "application/octet-stream";
/** A text read as it is written, whatever it says it is. */
const TEXT_TYPE = "text/plain;charset=utf-8";
/** A drawing is given whole in its address: a picture shows it, and no page can be sent to it. */
const DRAWING_ADDRESS = "data:image/svg+xml;charset=utf-8,";
const DRAWING_FILE = /\.svg$/i;

const extensionOf = (path: string): string => path.slice(path.lastIndexOf(".") + 1).toLowerCase();

function addressOf(path: string, body: FileBody): string {
  if (typeof body !== "string") return URL.createObjectURL(new Blob([new Uint8Array(body)], { type: INERT_MEDIA_TYPES[extensionOf(path)] ?? BYTES_TYPE }));
  return DRAWING_FILE.test(path) ? DRAWING_ADDRESS + encodeURIComponent(body) : URL.createObjectURL(new Blob([body], { type: TEXT_TYPE }));
}

/** The addresses a page has for the files it keeps in memory. */
export interface FileAddresses {
  /**
   * The address of a file as it is now. A file keeps its address while it is
   * the same, so that what plays it is not started again by a change made
   * elsewhere.
   */
  of: (path: string, body: FileBody) => string;
  /**
   * Lets go of the addresses of the files as they were and of the files that
   * are gone, once the documentation that has `files` is on the page.
   */
  settle: (files: Readonly<Project>) => void;
  /** Lets go of every address, when the page is left. */
  dispose: () => void;
}

interface Kept {
  body: FileBody;
  address: string;
}

/**
 * Keeps an address for each file a documentation in memory shows. What the
 * file is decides what a browser may do with its address: nothing a
 * documentation brings in runs as the site that shows it.
 */
export function createFileAddresses(): FileAddresses {
  const kept = new Map<string, Kept>();
  let replaced: string[] = [];
  const release = (addresses: Iterable<string>): void => {
    // Letting go of an address that is no address of bytes does nothing.
    for (const address of addresses) URL.revokeObjectURL(address);
  };

  return {
    of: (path, body) => {
      const known = kept.get(path);
      if (known?.body === body) return known.address;
      if (known) replaced.push(known.address);
      const address = addressOf(path, body);
      kept.set(path, { body, address });
      return address;
    },
    settle: (files) => {
      for (const [path, { body, address }] of kept) {
        if (files[path] === body) continue;
        replaced.push(address);
        kept.delete(path);
      }
      release(replaced);
      replaced = [];
    },
    dispose: () => {
      release([...replaced, ...Array.from(kept.values(), entry => entry.address)]);
      replaced = [];
      kept.clear();
    },
  };
}
