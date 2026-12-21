"use client";

import { memo, useDeferredValue, useEffect, useId, useMemo, useRef, useState, type ReactElement, type ReactNode } from "react";
import { FaGithub } from "@react-icons/all-files/fa/FaGithub";
import { markdownToHtml } from "@/entities/docs";
import { FiAlertCircle, FiArrowLeft, FiChevronDown, FiChevronRight, FiCode, FiFile, FiFolder, FiRefreshCw, FiX } from "@/shared/ui/fallback-icons";
import { trimSlashes } from "@/shared/lib/base-path";
import { ActionLink } from "@/shared/ui/action-bar";
import { PageLink } from "@/shared/ui/page-link";
import {
  buildGithubTreeUrl,
  DEFAULT_SOURCE_VIEWER_BRANCH,
  resolveSourceRepository,
  type SourceFileContent,
  type SourceTreeEntry,
  type SourceViewerRoute,
} from "@/entities/source-viewer";
import { SourceViewerSearchForm } from "@/features/source-viewer-search";
import { HighlightedMarkdown, type HighlightThemeMode } from "@/features/source-code-highlight";
import { searchTreeEntries } from "../model/search-tree-entries";
import { createSourceFileReader, type SourceFileReader } from "../model/source-file-reader";
import type { SourceViewerLabels } from "../model/source-viewer-labels";
import { CodeViewer, type CodeViewerProps } from "./code-viewer";
import styles from "./repository-source-browser.module.css";

type ViewMode = "code" | "preview";

interface SourceSelection {
  path: string;
  file: SourceTreeEntry | undefined;
}

interface TreeNode {
  entry: SourceTreeEntry;
  children: TreeNode[];
}

type ResolvedSource = Awaited<ReturnType<typeof resolveSourceRepository>>;

interface RepositorySourceBrowserProps {
  initialRoute: SourceViewerRoute;
  labels: SourceViewerLabels;
  showSearchForm?: boolean;
  /** Active site layout id: picks the matching VS Code token palette. */
  themeId?: string;
  /** Active site theme's mode: fallback palette (Dark+/Light+) for unmapped layouts. */
  themeMode?: HighlightThemeMode;
  onRouteChange?: (route: SourceViewerRoute, options?: { replace?: boolean }) => void;
  /** Standalone page only: a link back to the site, rendered beside the GitHub link. */
  backLink?: { href: string; label: string };
  /** Extra actions of the host page, rendered after the GitHub link. */
  actions?: ReactNode;
}

/** Sidebar placeholder line widths while the tree loads (mimics a file tree). */
const SKELETON_ROW_WIDTHS = ["72%", "58%", "84%", "64%", "48%", "76%"];
const TREE_BASE_PADDING = 8;
const TREE_LEVEL_INDENT = 16;
/** Results of a search drawn at a time; the reader asks for the next ones. */
const TREE_RESULTS_PAGE = 200;

function normalizeInput(value: string): string {
  return trimSlashes(value.trim());
}

function isMarkdownFile(path: string): boolean {
  return /\.mdx?$/i.test(path);
}

/** Markdown opens rendered; everything else opens as code. */
function defaultViewMode(path: string): ViewMode {
  return isMarkdownFile(path) ? "preview" : "code";
}

function getParentPath(path: string): string {
  const parts = path.split("/").filter(Boolean);
  parts.pop();
  return parts.join("/");
}

function getEntryDepth(path: string): number {
  return path.split("/").filter(Boolean).length - 1;
}

function getDirectoryEntries(entries: SourceTreeEntry[], directoryPath: string): SourceTreeEntry[] {
  const prefix = directoryPath ? `${directoryPath}/` : "";
  return entries
    .filter((entry) => entry.path.startsWith(prefix) && entry.path !== directoryPath && !entry.path.slice(prefix.length).includes("/"))
    .sort(sortEntries);
}

function sortEntries(a: SourceTreeEntry, b: SourceTreeEntry): number {
  if (a.type !== b.type) return a.type === "tree" ? -1 : 1;
  return a.name.localeCompare(b.name);
}

function buildTree(entries: SourceTreeEntry[]): TreeNode[] {
  const directories = new Map<string, TreeNode>();
  const directoryEntriesByPath = new Map<string, SourceTreeEntry>(
    entries.filter((entry) => entry.type === "tree").map((entry) => [entry.path, entry]),
  );
  const roots: TreeNode[] = [];

  function ensureDirectory(entry: SourceTreeEntry): TreeNode {
    const existing = directories.get(entry.path);
    if (existing) return existing;
    const node: TreeNode = { entry, children: [] };
    directories.set(entry.path, node);
    const parentPath = getParentPath(entry.path);
    if (parentPath) {
      const parentEntry = directoryEntriesByPath.get(parentPath);
      if (parentEntry) ensureDirectory(parentEntry).children.push(node);
    } else {
      roots.push(node);
    }
    return node;
  }

  entries.filter((entry) => entry.type === "tree").sort(sortEntries).forEach(ensureDirectory);
  for (const file of entries.filter((entry) => entry.type === "blob").sort(sortEntries)) {
    const parentPath = getParentPath(file.path);
    const node = { entry: file, children: [] };
    if (parentPath) {
      const parent = directories.get(parentPath);
      if (parent) parent.children.push(node);
      else roots.push(node);
    } else {
      roots.push(node);
    }
  }
  return roots.sort((a, b) => sortEntries(a.entry, b.entry));
}

function formatBytes(value: number | undefined): string {
  if (value === undefined) return "";
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

function findInitialSelection(entries: SourceTreeEntry[], requestedPath: string): SourceSelection {
  const exact = entries.find((entry) => entry.path === requestedPath);
  if (exact?.type === "tree") return { path: exact.path, file: undefined };
  if (exact?.type === "blob") return { path: exact.path, file: exact };
  const readme = entries.find((entry) => entry.type === "blob" && entry.path.toLowerCase() === "readme.md");
  return { path: "", file: readme };
}

function buildCrumbs(path: string, repositoryName: string): Array<{ label: string; path: string }> {
  const parts = path.split("/").filter(Boolean);
  const crumbs = [{ label: repositoryName, path: "" }];
  let current = "";
  for (const part of parts) {
    current = current ? `${current}/${part}` : part;
    crumbs.push({ label: part, path: current });
  }
  return crumbs;
}

const MarkdownPreview = memo(function MarkdownPreview({ content, themeId, themeMode }: Readonly<Omit<CodeViewerProps, "filePath">>) {
  const html = useMemo(() => markdownToHtml(content), [content]);
  return <HighlightedMarkdown className={styles.markdownPreview} html={html} theme={{ id: themeId, mode: themeMode }} />;
});

interface DirectoryListingProps {
  entries: SourceTreeEntry[];
  currentDirectory: string;
  labels: SourceViewerLabels;
  treeQuery: string;
  onClearQuery: () => void;
  onSelectDirectory: (path: string) => void;
  onSelectFile: (entry: SourceTreeEntry) => void;
}

/** Rows of the current directory, or the empty-state card (with a clear-filter action while a filter is on). */
function DirectoryListing({
  entries,
  currentDirectory,
  labels,
  treeQuery,
  onClearQuery,
  onSelectDirectory,
  onSelectFile,
}: Readonly<DirectoryListingProps>): ReactElement {
  if (entries.length === 0 && !currentDirectory) {
    return (
      <div className={`${styles.state} ${styles.stateCard}`}>
        <FiFolder aria-hidden className={styles.stateIcon} />
        <p className={styles.stateMessage}>{labels.empty}</p>
        {treeQuery ? (
          <button type="button" className={styles.treeButton} onClick={onClearQuery}>
            <FiX aria-hidden /> {labels.clear}
          </button>
        ) : null}
      </div>
    );
  }
  return (
    <table className={styles.fileTable} aria-label={labels.files}>
      <thead><tr><th scope="col">{labels.name}</th><th scope="col">{labels.size}</th></tr></thead>
      <tbody>
        {currentDirectory ? (
          <tr><td colSpan={2}>
            <button type="button" className={styles.fileRow} aria-label={labels.parent} onClick={() => onSelectDirectory(getParentPath(currentDirectory))}>
              <FiArrowLeft aria-hidden /><span>..</span>
            </button>
          </td></tr>
        ) : null}
        {entries.map((entry) => (
          <tr key={entry.path}>
            <td>
              <button type="button" className={styles.fileRow} onClick={() => (entry.type === "tree" ? onSelectDirectory(entry.path) : onSelectFile(entry))}>
                {entry.type === "tree" ? <FiFolder className={styles.folderIcon} aria-hidden /> : <FiFile aria-hidden />}
                <span className={styles.fileName}>{entry.name}</span>
              </button>
            </td>
            <td className={styles.fileMeta}>{entry.type === "blob" ? formatBytes(entry.size) : ""}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

interface ViewerErrorProps {
  error: string;
  retry: string;
  onRetry: () => void;
}

function ViewerError({ error, retry, onRetry }: Readonly<ViewerErrorProps>): ReactElement {
  return (
    <div className={`${styles.state} ${styles.stateCard}`} role="alert">
      <FiAlertCircle aria-hidden className={`${styles.stateIcon} ${styles.error}`} />
      <p className={`${styles.stateMessage} ${styles.error}`}>{error}</p>
      <button type="button" className={styles.button} onClick={onRetry}>
        <FiRefreshCw aria-hidden /> {retry}
      </button>
    </div>
  );
}

interface SelectedFileViewerProps {
  readFile: SourceFileReader;
  path: string;
  labels: SourceViewerLabels;
  themeId: string | undefined;
  themeMode: HighlightThemeMode;
}

function SelectedFileViewer({ readFile, path, labels, themeId, themeMode }: Readonly<SelectedFileViewerProps>): ReactElement {
  const [viewMode, setViewMode] = useState(() => defaultViewMode(path));
  const [file, setFile] = useState<SourceFileContent | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let current = true;
    readFile(path).then(
      (result) => { if (current) setFile(result); },
      () => { if (current) setFailed(true); },
    );
    return () => { current = false; };
  }, [readFile, path, attempt]);

  function retry() {
    setFailed(false);
    setAttempt(previous => previous + 1);
  }

  if (failed) return <ViewerError error={labels.fileError} retry={labels.retry} onRetry={retry} />;
  if (!file) return <div className={styles.state}>{labels.loadingFile}</div>;

  return (
    <section className={styles.viewer}>
      <div className={styles.viewerHeader}>
        <div className={styles.viewerTitle}>{path}</div>
        {isMarkdownFile(path) ? (
          <div className={styles.modeGroup}>
            <button type="button" className={`${styles.modeButton} ${viewMode === "preview" ? styles.modeButtonActive : ""}`} onClick={() => setViewMode("preview")}>
              {labels.preview}
            </button>
            <button type="button" className={`${styles.modeButton} ${viewMode === "code" ? styles.modeButtonActive : ""}`} onClick={() => setViewMode("code")}>
              {labels.code}
            </button>
          </div>
        ) : null}
      </div>
      {viewMode === "preview"
        ? <MarkdownPreview content={file.content} themeId={themeId} themeMode={themeMode} />
        : <CodeViewer content={file.content} filePath={path} themeId={themeId} themeMode={themeMode} />}
    </section>
  );
}

export function RepositorySourceBrowser({
  initialRoute,
  labels,
  showSearchForm = true,
  themeId,
  themeMode = "dark",
  onRouteChange,
  backLink,
  actions,
}: Readonly<RepositorySourceBrowserProps>): ReactElement {
  const [requestedRoute, setRequestedRoute] = useState(initialRoute);
  const [ownerInput, setOwnerInput] = useState(initialRoute.owner);
  const [repoInput, setRepoInput] = useState(initialRoute.repo);
  const [branchInput, setBranchInput] = useState(initialRoute.branch);
  const [treeQuery, setTreeQuery] = useState("");
  const [source, setSource] = useState<ResolvedSource | null>(null);
  const [treeFailed, setTreeFailed] = useState(false);
  const [selection, setSelection] = useState<SourceSelection>({ path: initialRoute.path, file: undefined });
  const { path: activePath, file: selectedFile } = selection;
  const repository = source?.repository;
  const route = source?.route ?? requestedRoute;
  const readFile = useMemo(() => createSourceFileReader(route), [route]);
  const isLoadingTree = !source && !treeFailed;
  const [isTreeOpen, setIsTreeOpen] = useState(false);
  const treeId = useId();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const onRouteChangeRef = useRef(onRouteChange);
  onRouteChangeRef.current = onRouteChange;

  const [treeResultPages, setTreeResultPages] = useState(1);
  // The field answers each key at once; the results follow when the page is free.
  const deferredTreeQuery = useDeferredValue(treeQuery);
  const treeResults = useMemo(
    () => searchTreeEntries(repository?.entries ?? [], deferredTreeQuery, treeResultPages * TREE_RESULTS_PAGE),
    [repository?.entries, deferredTreeQuery, treeResultPages],
  );
  const treeNodes = useMemo(() => buildTree(repository?.entries ?? []), [repository?.entries]);
  const isFileView = selectedFile?.path === activePath;
  const currentDirectory = isFileView ? getParentPath(activePath) : activePath;
  const directoryEntries = useMemo(() => getDirectoryEntries(repository?.entries ?? [], currentDirectory), [repository?.entries, currentDirectory]);

  useEffect(() => {
    let cancelled = false;
    resolveSourceRepository(requestedRoute).then(
      (resolved) => {
        if (cancelled) return;
        setSource(resolved);
        setSelection(findInitialSelection(resolved.repository.entries, resolved.route.path));
        setExpanded({});
        if (resolved.route.branch !== requestedRoute.branch) {
          setBranchInput(resolved.route.branch);
          onRouteChangeRef.current?.(resolved.route, { replace: true });
        }
      },
      () => { if (!cancelled) setTreeFailed(true); },
    );
    return () => { cancelled = true; };
  }, [requestedRoute]);

  function selectFile(entry: SourceTreeEntry) {
    setSelection({ path: entry.path, file: entry });
    onRouteChange?.({ ...route, path: entry.path });
  }

  function selectDirectory(path: string) {
    setSelection({ path, file: undefined });
    setExpanded((prev) => ({ ...prev, [path]: true }));
    onRouteChange?.({ ...route, path });
  }

  function requestTree(next: SourceViewerRoute) {
    setSource(null);
    setTreeFailed(false);
    setSelection({ path: next.path, file: undefined });
    setRequestedRoute(next);
  }

  function submitSearch() {
    const nextRoute = {
      owner: normalizeInput(ownerInput),
      repo: normalizeInput(repoInput),
      branch: normalizeInput(branchInput) || DEFAULT_SOURCE_VIEWER_BRANCH,
      path: "",
    };
    if (!nextRoute.owner || !nextRoute.repo || !nextRoute.branch) return;
    requestTree(nextRoute);
    onRouteChange?.(nextRoute);
  }

  /** A new search begins again from its first results. */
  function changeTreeQuery(query: string) {
    setTreeQuery(query);
    setTreeResultPages(1);
  }

  function toggleTreeDirectory(path: string) {
    setExpanded((previous) => {
      const isOpen = previous[path] ?? (activePath === path || activePath.startsWith(`${path}/`));
      return { ...previous, [path]: !isOpen };
    });
  }

  function renderNode(node: TreeNode): React.ReactNode {
    const isDirectory = node.entry.type === "tree";
    const isOpen = expanded[node.entry.path] ?? (activePath === node.entry.path || activePath.startsWith(`${node.entry.path}/`));
    const directoryChevron = isOpen ? <FiChevronDown aria-hidden /> : <FiChevronRight aria-hidden />;
    return (
      <div key={node.entry.path}>
        <button
          type="button"
          className={`${styles.treeItem} ${selectedFile?.path === node.entry.path ? styles.treeItemActive : ""}`}
          aria-expanded={isDirectory ? isOpen : undefined}
          aria-current={activePath === node.entry.path ? "page" : undefined}
          style={{ paddingLeft: `${TREE_BASE_PADDING + Math.max(0, getEntryDepth(node.entry.path)) * TREE_LEVEL_INDENT}px` }}
          onClick={() => (isDirectory ? toggleTreeDirectory(node.entry.path) : selectFile(node.entry))}
        >
          <span className={styles.treeChevron}>{isDirectory ? directoryChevron : null}</span>
          {isDirectory ? <FiFolder className={styles.folderIcon} aria-hidden /> : <FiFile aria-hidden />}
          <span className={styles.fileName}>{node.entry.name}</span>
        </button>
        {isDirectory && isOpen ? node.children.map(renderNode) : null}
      </div>
    );
  }

  /** Sidebar tree: loading skeleton, flat filter results, or the nested tree. */
  function renderTreeContent(): React.ReactNode {
    if (isLoadingTree) {
      return (
        <div className={styles.state}>
          <div className={styles.skeletonTree} aria-hidden>
            {SKELETON_ROW_WIDTHS.map((width) => (
              <span key={width} className={styles.skeletonRow} style={{ width }} />
            ))}
          </div>
        </div>
      );
    }
    if (treeQuery) {
      const { matches, total } = treeResults;
      return (
        <>
          {matches.map((entry) => (
            <button
              key={entry.path}
              type="button"
              className={`${styles.treeItem} ${selectedFile?.path === entry.path ? styles.treeItemActive : ""}`}
              aria-current={activePath === entry.path ? "page" : undefined}
              onClick={() => (entry.type === "tree" ? selectDirectory(entry.path) : selectFile(entry))}
            >
              <span className={styles.treeChevron} />
              {entry.type === "tree" ? <FiFolder className={styles.folderIcon} aria-hidden /> : <FiFile aria-hidden />}
              <span className={styles.fileName}>{entry.path}</span>
            </button>
          ))}
          {matches.length < total ? (
            <>
              <p className={styles.treeCount} aria-live="polite">{`${matches.length} / ${total}`}</p>
              <button type="button" className={`${styles.button} ${styles.treeMore}`} onClick={() => setTreeResultPages((pages) => pages + 1)}>
                {labels.moreResults}
              </button>
            </>
          ) : null}
        </>
      );
    }
    return treeNodes.map(renderNode);
  }

  return (
    <div className={styles.browser}>
      <section className={styles.toolbar}>
        <div className={styles.titleRow}>
          <h2 className={styles.title}>
            <FiCode aria-hidden /><span>{route.owner}<span className={styles.pathSeparator}> / </span><strong>{route.repo}</strong></span>
          </h2>
          <div className={styles.titleActions}>
            {backLink && (
              <PageLink className={styles.externalLink} href={backLink.href} title={backLink.label}>
                <FiArrowLeft aria-hidden /> {backLink.label}
              </PageLink>
            )}
            <ActionLink label="GitHub" href={buildGithubTreeUrl({ ...route, path: activePath })} target="_blank" rel="noreferrer">
              <FaGithub aria-hidden />
            </ActionLink>
            {actions}
          </div>
        </div>
        {showSearchForm ? (
          <SourceViewerSearchForm
            owner={ownerInput}
            repo={repoInput}
            branch={branchInput}
            ownerLabel={labels.owner}
            repoLabel={labels.repo}
            branchLabel={labels.branch}
            submitLabel={labels.submit}
            onOwnerChange={setOwnerInput}
            onRepoChange={setRepoInput}
            onBranchChange={setBranchInput}
            onSubmit={submitSearch}
            classNames={{ form: styles.form, input: styles.input, button: styles.button }}
          />
        ) : null}
      </section>

      <div className={styles.repositoryBar}>
        <button type="button" className={styles.filesToggle} aria-expanded={isTreeOpen} aria-controls={treeId} onClick={() => setIsTreeOpen((previous) => !previous)}>
          <FiFolder aria-hidden />{labels.files}<FiChevronDown aria-hidden />
        </button>
        <span className={styles.branchBadge}><FiCode aria-hidden /><span>{labels.branch}: <strong>{route.branch}</strong></span></span>
        <nav className={styles.breadcrumb} aria-label={labels.path}>
          {buildCrumbs(activePath, route.repo).map((crumb, index, crumbs) => (
            <span key={crumb.path || "root"}>
              {isFileView && index === crumbs.length - 1 ? <span aria-current="page">{crumb.label}</span> : (
                <button type="button" className={styles.breadcrumbButton} aria-current={crumb.path === activePath ? "page" : undefined} onClick={() => selectDirectory(crumb.path)}>{crumb.label}</button>
              )}
              {index < crumbs.length - 1 ? <span className={styles.pathSeparator}>/</span> : null}
            </span>
          ))}
        </nav>
      </div>
      <section className={styles.layout}>
        <aside id={treeId} className={`${styles.sidebar} ${isTreeOpen ? styles.sidebarOpen : ""}`} aria-label={labels.files}>
          <div className={styles.sidebarHeader}>
            <strong className={styles.sidebarTitle}>{labels.files}</strong>
            <div className={styles.filterRow}>
              <input className={styles.input} value={treeQuery} onChange={(event) => changeTreeQuery(event.target.value)} placeholder={labels.filter} aria-label={labels.filter} />
              <button type="button" className={styles.treeButton} aria-label={labels.clear} title={labels.clear} onClick={() => changeTreeQuery("")}><FiX aria-hidden /></button>
            </div>
          </div>
          <div className={styles.tree}>
            <div className={styles.treeContent}>{renderTreeContent()}</div>
          </div>
        </aside>
        <div className={styles.main}>
          {isLoadingTree && <output className={styles.state}>{labels.loadingTree}</output>}
          {!isFileView && !isLoadingTree && repository ? (
            <section className={styles.panel}>
              <div className={styles.fileList}>
                <DirectoryListing entries={directoryEntries} currentDirectory={currentDirectory} labels={labels} treeQuery={treeQuery} onClearQuery={() => changeTreeQuery("")} onSelectDirectory={selectDirectory} onSelectFile={selectFile} />
              </div>
            </section>
          ) : null}
          {treeFailed && <ViewerError error={labels.notFound} retry={labels.retry} onRetry={() => requestTree({ ...requestedRoute })} />}
          {selectedFile && (
            <SelectedFileViewer key={selectedFile.path} readFile={readFile} path={selectedFile.path} labels={labels} themeId={themeId} themeMode={themeMode} />
          )}
        </div>
      </section>
    </div>
  );
}
