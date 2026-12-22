import { resolveObjectURL } from "node:buffer";
import { afterEach, describe, expect, it } from "vitest";
import { createFileAddresses, type FileAddresses } from "@/page-slices/create-docs/model/file-addresses";

let addresses: FileAddresses;
const open = (): FileAddresses => {
  addresses = createFileAddresses();
  return addresses;
};

afterEach(() => addresses?.dispose());

describe("the addresses a page has for the files it keeps", () => {
  it("tells a browser what the bytes of a file are only when it shows them without running anything", () => {
    const { of } = open();
    const typeOf = (path: string): string | undefined => resolveObjectURL(of(path, new Uint8Array([1, 2, 3])))?.type;

    expect(typeOf("a/photo.PNG")).toBe("image/png");
    expect(typeOf("a/photo.jpeg")).toBe("image/jpeg");
    expect(typeOf("a/guide.pdf")).toBe("application/pdf");
    expect(typeOf("a/clip.mp4")).toBe("video/mp4");
    expect(typeOf("a/track.mp3")).toBe("audio/mpeg");
    expect(typeOf("a/captions.vtt")).toBe("text/vtt");
    // Anything else is bytes to save: a browser that is sent there shows nothing and runs nothing.
    for (const path of ["a/page.xhtml", "a/page.shtml", "a/drawing.svgz", "a/archive.zip", "a/unnamed"]) expect(typeOf(path)).toBe("application/octet-stream");
  });

  it("gives a text an address that shows it as text, and a drawing one that no page can be sent to", async () => {
    const { of } = open();
    const drawing = '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script><text>á</text></svg>';
    const script = "<script>alert(1)</script>";

    const drawn = of("a/logo.svg", drawing);
    expect(drawn.startsWith("data:image/svg+xml;charset=utf-8,")).toBe(true);
    expect(decodeURIComponent(drawn.slice(drawn.indexOf(",") + 1))).toBe(drawing);

    for (const path of ["a/page.html", "a/program.js", "a/notes.txt", "a/data.json"]) {
      const kept = resolveObjectURL(of(path, script));
      expect(kept?.type).toBe("text/plain;charset=utf-8");
      await expect(kept?.text()).resolves.toBe(script);
    }
  });

  it("keeps the address of a file while the file is the same, and lets go of the old one once what replaced it is drawn", () => {
    const { of, settle, dispose } = open();
    const bytes = new Uint8Array([1]);
    const changed = new Uint8Array([2]);
    const first = of("a/clip.mp4", bytes);

    expect(of("a/clip.mp4", bytes)).toBe(first);
    expect(of("a/other.mp4", bytes)).not.toBe(first);
    const second = of("a/clip.mp4", changed);
    expect(second).not.toBe(first);
    // What is on the page still plays the file as it was.
    expect(resolveObjectURL(first)).toBeDefined();

    settle({ "a/clip.mp4": changed, "a/other.mp4": bytes });
    expect(resolveObjectURL(first)).toBeUndefined();
    expect(resolveObjectURL(second)).toBeDefined();
    expect(of("a/clip.mp4", changed)).toBe(second);
    expect(of("a/clip.mp4", new Uint8Array([2]))).not.toBe(second);

    dispose();
    expect(resolveObjectURL(second)).toBeUndefined();
  });

  it("lets go of the address of a file that was taken out, and keeps the ones of the files that stay", () => {
    const { of, settle } = open();
    const clip = new Uint8Array([1]);
    const photo = new Uint8Array([2]);
    const kept = of("a/photo.png", photo);
    const left = of("a/clip.mp4", clip);

    settle({ "a/photo.png": photo, "a/clip.mp4": clip });
    expect(resolveObjectURL(left)).toBeDefined();

    settle({ "a/photo.png": photo });
    expect(resolveObjectURL(left)).toBeUndefined();
    expect(resolveObjectURL(kept)).toBeDefined();
    expect(of("a/photo.png", photo)).toBe(kept);
  });

  it("gives a file that comes back an address again", () => {
    const { of, settle } = open();
    const clip = new Uint8Array([1]);
    const first = of("a/clip.mp4", clip);

    settle({});
    const again = of("a/clip.mp4", clip);

    expect(again).not.toBe(first);
    expect(resolveObjectURL(again)).toBeDefined();
  });

  it("lets go of a file that changed and is no longer shown", () => {
    const { of, settle } = open();
    const first = of("a/notes.txt", "one");

    settle({ "a/notes.txt": "two" });

    expect(resolveObjectURL(first)).toBeUndefined();
  });
});
