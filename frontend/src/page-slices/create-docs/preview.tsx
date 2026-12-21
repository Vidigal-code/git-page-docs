import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { renderMarkdownBody } from "@/entities/docs";
import { HighlightedMarkdown } from "@/features/source-code-highlight";
import markdown from "@/shared/ui/markdown/markdown.module.css";
import styles from "./studio.module.css";
import type { Project } from "./project";

function Asset({ path, bytes }: Readonly<{ path: string; bytes: Uint8Array }>) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const type = path.endsWith(".pdf") ? "application/pdf" : "";
    const blob = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type }));
    setUrl(blob);
    return () => URL.revokeObjectURL(blob);
  }, [bytes, path]);
  if (!url) return null;
  if (/\.(png|webp|jpe?g|gif)$/i.test(path)) return <Image unoptimized src={url} width={900} height={600} style={{ height: "auto" }} alt={path} />;
  if (path.endsWith(".pdf")) return <iframe title="PDF preview" src={url} />;
  if (/\.(wav|mp3|ogg)$/i.test(path)) return <audio controls src={url}><track kind="captions" /></audio>;
  if (/\.(mp4|webm)$/i.test(path)) return <video controls src={url}><track kind="captions" /></video>;
  return <a href={url} download={path.split("/").pop()}>Download · {bytes.length} bytes</a>;
}

function render(value: string): string {
  try {
    return renderMarkdownBody(value.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, ""));
  } catch (error) {
    return renderMarkdownBody(String(error));
  }
}

interface PreviewProps {
  mode: "dark" | "light";
  files: Project;
  path: string;
  onOpen: (path: string) => void;
}

function localPath(path: string, link: string): string {
  const base = new URL(path, "https://local.invalid/");
  const url = URL.parse(link, base);
  return url?.origin === base.origin ? url.pathname.slice(1) : "";
}

export function Preview({ files, path, onOpen, mode }: Readonly<PreviewProps>) {
  const body = files[path];
  const source = useDeferredValue(typeof body === "string" ? body : "");
  const isMarkdown = /\.md$/i.test(path);
  const html = useMemo(() => isMarkdown ? render(source) : "", [source, isMarkdown]);
  const article = useRef<HTMLElement>(null);
  useEffect(() => {
    const host = article.current;
    if (!host) return;
    const urls: string[] = [];
    for (const image of host.querySelectorAll("img")) {
      const src = image.dataset.original ?? image.getAttribute("src") ?? "";
      image.dataset.original = src;
      const bytes = files[localPath(path, src)];
      if (bytes instanceof Uint8Array) {
        const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)]));
        urls.push(url);
        image.src = url;
      }
    }
    const follow = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const href = event.target.closest("a")?.getAttribute("href");
      if (!href) return;
      event.preventDefault();
      if (href.startsWith("#")) host.querySelector("#" + CSS.escape(href.slice(1)))?.scrollIntoView();
      else {
        const key = localPath(path, href);
        if (Object.hasOwn(files, key)) onOpen(key);
      }
    };
    host.addEventListener("click", follow);
    return () => {
      host.removeEventListener("click", follow);
      urls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [files, html, path, onOpen]);
  if (typeof body !== "string") return body && <Asset bytes={body} path={path} />;
  if (/\.html?$/i.test(path)) return <iframe title="HTML preview" sandbox="" srcDoc={source} />;
  if (!isMarkdown) return <pre>{source}</pre>;
  return <article ref={article}>
    <HighlightedMarkdown html={html} className={markdown.content + " " + styles.paper} theme={{ mode }} />
  </article>;
}
