"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PageLink } from "@/shared/ui/page-link";
import { archive, type Archive } from "./archives";
import { encode, exportFolder, mergeFiles, readFiles } from "./files";
import { inspect, movePage, removePage } from "./pages";
import { addPage, format, root, versionPath, type Project } from "./project";
import { Preview } from "./preview";
import styles from "./studio.module.css";

const tools = [
  ["Heading", "## ", ""], ["Bold", "**", "**"], ["Italic", "_", "_"],
  ["Link", "[", "](https://)"], ["Image", "![", "](image.png)"],
  ["List", "- ", ""], ["Quote", "> ", ""], ["Code", "```\n", "\n```"],
  ["Table", "| Column | Value |\n| --- | --- |\n| ", " | 1 |"],
];
const historyLimit = 60;
const basename = (path: string) => path.split("/").pop() ?? path;
const first = (files: Project) => {
  const { site, documents } = inspect(files);
  return documents.find(key => key.includes("/" + site?.defaultLanguage + "/")) ?? documents[0] ?? root;
};
type Snapshot = { files: Project; path: string };

export function Studio({ initial }: Readonly<{ initial: Project }>) {
  const [current, setCurrent] = useState<Snapshot>(() => ({ files: initial, path: first(initial) }));
  const { files, path } = current;
  const [past, setPast] = useState<Snapshot[]>([]);
  const [future, setFuture] = useState<Snapshot[]>([]);
  const [filter, setFilter] = useState("");
  const [view, setView] = useState("Split");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showFiles, setShowFiles] = useState(false);
  const [output, setOutput] = useState<Archive | "folder">("zip");
  const editor = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const directory = useRef<HTMLInputElement>(null);
  const { documents, site, error } = useMemo(() => inspect(files), [files]);
  const language = site?.defaultLanguage ?? "en";
  const [lastPage, setLastPage] = useState(() => first(initial));
  const previewPath = path.endsWith("/config.json") && files[lastPage] !== undefined ? lastPage : path;
  const body = files[path];
  const paths = [...documents, ...Object.keys(files).filter(key => !/\.md$/i.test(key))];
  const visible = paths.filter(key => key.toLowerCase().includes(filter.toLowerCase()));
  const local = visible.filter(key => key.includes("/" + language + "/md/"));
  const position = local.indexOf(path);

  useEffect(() => {
    if (files === initial) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [files, initial]);

  function commit(next: Project, selected = path) {
    setPast([...past.slice(1 - historyLimit), current]);
    setFuture([]);
    setCurrent({ files: next, path: selected });
    setMessage("");
  }
  function open(key: string) {
    if (documents.includes(key)) setLastPage(key);
    setShowFiles(false);
    setShowSettings(false);
    setCurrent({ files, path: key });
    setMessage("");
  }
  async function run(task: () => void | Promise<void>) {
    setMessage("");
    try { await task(); } catch (reason) { setMessage(String(reason)); }
  }
  function configure(patch: object) {
    const config = JSON.parse(String(files[root]));
    commit({ ...files, [root]: format({ ...config, site: { ...config.site, ...patch } }) });
  }
  function create() {
    const title = window.prompt("New Markdown page title")?.trim();
    if (!title) return;
    const next = addPage(files, title, language);
    setFilter("");
    commit(next, Object.keys(next).at(-1));
  }
  async function upload(input: File[]) {
    if (!input.length || busy) return;
    setBusy(true);
    const incoming = await readFiles(input).finally(() => setBusy(false));
    if (incoming[root] && !window.confirm("Replace this workspace with the imported project?")) return;
    const next = mergeFiles(files, incoming, language);
    const issue = inspect(next).error;
    if (issue) throw new Error(issue);
    setFilter("");
    commit(next, incoming[root] ? first(next) : Object.keys(next).at(-1));
  }
  async function download() {
    if (error) throw new Error(error);
    for (const [key, content] of Object.entries(files)) {
      if (key.endsWith("/config.json") && typeof content === "string") JSON.parse(content);
    }
    const entries = encode(files);
    if (output === "folder") await exportFolder(entries);
    else {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(archive(entries, output));
      link.download = "gitpagedocs." + output;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    }
    setMessage("Export ready · " + paths.length + " files");
  }
  function insert(prefix: string, suffix: string) {
    const field = editor.current;
    if (!field) return;
    const { selectionStart: start, selectionEnd: end, value } = field;
    const text = value.slice(start, end) || "Text";
    commit({ ...files, [path]: value.slice(0, start) + prefix + text + suffix + value.slice(end) });
    field.focus();
    requestAnimationFrame(() => field.setSelectionRange(start + prefix.length, start + prefix.length + text.length));
  }
  function move(from: string, to: string) {
    void run(() => commit(movePage(files, from, to), from));
  }
  return <main className={styles.studio} data-view={view} inert={busy}
    onDragOver={event => event.preventDefault()}
    onDrop={event => { event.preventDefault(); void run(() => upload(Array.from(event.dataTransfer.files))); }}>
    <header className={styles.bar}>
      <PageLink href="/">GitPageDocs</PageLink><h1>Create</h1>
      <button disabled={!past.length} onClick={() => {
        setFuture([current, ...future]); setCurrent(past.at(-1)!); setPast(past.slice(0, -1));
      }}>Undo</button>
      <button disabled={!future.length} onClick={() => {
        setPast([...past, current]); setCurrent(future[0]); setFuture(future.slice(1));
      }}>Redo</button>
      <button onClick={() => picker.current?.click()}>Import</button>
      <button onClick={() => directory.current?.click()}>Open folder</button>
      {[picker, directory].map(ref => <input hidden multiple type="file" key={ref === picker ? "files" : "folder"} ref={ref}
        {...(ref === directory ? { webkitdirectory: "" } : {})} onChange={event => {
          const input = Array.from(event.target.files ?? []);
          event.target.value = "";
          void run(() => upload(input));
        }} />)}
      <select aria-label="Export format" value={output} onChange={event => setOutput(event.target.value as typeof output)}>
        <option value="zip">ZIP</option><option value="rar">RAR</option><option value="7z">7z</option><option value="folder">Folder</option>
      </select>
      <button className={styles.primary} onClick={() => run(download)}>Export</button>
    </header>
    <div className={styles.bar}>
      <button className={styles.mobile} aria-expanded={showSettings} onClick={() => setShowSettings(!showSettings)}>Settings</button>
      {["Edit", "Split", "Preview"].map(mode => <button key={mode} aria-pressed={view === mode} onClick={() => setView(mode)}>{mode}</button>)}
      <div className={styles.settings} data-open={showSettings}>
      <input aria-label="Site name" value={site?.name ?? ""} disabled={!site} onChange={event => configure({ name: event.target.value })} />
      <select disabled={!site} aria-label="Language" value={language} onChange={event => {
        const lang = event.target.value;
        const key = path.replace("/" + language + "/", "/" + lang + "/");
        const config = JSON.parse(String(files[root]));
        config.site.defaultLanguage = lang;
        commit({ ...files, [root]: format(config) }, files[key] === undefined ? path : key);
      }}>{["en","pt","es"].map(lang => <option key={lang}>{lang}</option>)}</select>
      <select disabled={!site} aria-label="Theme mode" value={site?.defaultThemeMode ?? "dark"} onChange={event => configure({ defaultThemeMode: event.target.value })}>
        <option value="dark">Dark</option><option value="light">Light</option>
      </select>
      <select disabled={!site} aria-label="Containers" value={site?.containerMode?.defaultMode ?? "classic"} onChange={event =>
        configure({ containerMode: { ...site?.containerMode, defaultMode: event.target.value } })}>
        <option value="classic">Classic</option><option value="modern">Modern</option>
      </select>
      <button onClick={() => open(root)}>Site JSON</button>
      <button onClick={() => run(() => open(versionPath(files)))}>Routes JSON</button>
      </div>
    </div>
    {(error || message) && <output className={styles.notice}>{error || message}</output>}
    <div className={styles.workspace}>
      <aside data-open={showFiles}>
        <div className={styles.bar}>
          <strong className={styles.desktop}>Files · {paths.length}</strong>
          <button className={styles.mobile} aria-expanded={showFiles} onClick={() => setShowFiles(!showFiles)}>Files · {paths.length}</button>
          <button className={styles.primary} onClick={() => run(create)}>+ Page</button>
          <input type="search" placeholder="Find files" aria-label="Find files" value={filter} onFocus={() => setShowFiles(true)} onChange={event => setFilter(event.target.value)} />
        </div>
        <div className={styles.files}>
          {visible.map(key => <button key={key} title={key} aria-pressed={key === path} onClick={() => open(key)}
            draggable={documents.includes(key)} onDragStart={event => event.dataTransfer.setData("text/page", key)}
            onDrop={event => {
              const from = event.dataTransfer.getData("text/page");
              if (!from) return;
              event.stopPropagation(); event.preventDefault(); move(from, key);
            }}>{key.split("/").slice(4).join("/") || key.slice(12)}</button>)}
        </div>
        <small>Drop files or ZIP here. Drag pages to reorder.</small>
      </aside>
      <section className={styles.source}>
        <div className={styles.bar}><strong title={path}>{basename(path)}</strong>
          {documents.includes(path) && <>
            <button aria-label="Move page up" disabled={position <= 0} onClick={() => move(path, local[position - 1])}>↑</button>
            <button aria-label="Move page down" disabled={position < 0 || position >= local.length - 1} onClick={() => move(path, local[position + 1])}>↓</button>
            <button onClick={() => run(() => {
              if (!window.confirm("Delete " + basename(path) + "?")) return;
              const next = removePage(files, path);
              commit(next, first(next));
            })}>Delete</button>
          </>}
        </div>
        {documents.includes(path) && <div className={styles.tools}>
          {tools.map(([label, prefix, suffix]) => <button key={label} onClick={() => insert(prefix, suffix)}>{label}</button>)}
        </div>}
        {typeof body === "string" ? <textarea key={path} ref={editor} aria-label="Source" spellCheck={false}
          value={body} onChange={event => commit({ ...files, [path]: event.target.value })} /> : <p>Binary asset · {body.length} bytes</p>}
      </section>
      <section className={styles.preview} data-theme={site?.defaultThemeMode} data-mode={site?.containerMode?.defaultMode}>
        <div className={styles.bar}><strong>{site?.name}</strong><small>Live preview</small></div>
        <div className={styles.canvas}>
          <Preview key={previewPath} files={files} path={previewPath} onOpen={open}
            mode={site?.defaultThemeMode === "light" ? "light" : "dark"} />
        </div>
      </section>
    </div>
  </main>;
}
