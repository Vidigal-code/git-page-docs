"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { FiEdit2 } from "@react-icons/all-files/fi/FiEdit2";
import { FiExternalLink } from "@react-icons/all-files/fi/FiExternalLink";
import { FiMoreHorizontal } from "@react-icons/all-files/fi/FiMoreHorizontal";
import { fill, type StudioTexts } from "../content";
import type { Project } from "../model/project";
import { searchProject, type SearchEntry, type SearchGroup } from "../model/search";
import styles from "./studio.module.css";

/** How many entries are listed at once; a search with more is narrowed by its user. */
const RESULT_LIMIT = 120;
const GROUP_ORDER: readonly SearchGroup[] = ["containers", "pages", "menu", "settings", "files"];

/** What is done with what the search found. */
interface ResultActions {
  /** Opens the editor of what an entry is. */
  onEdit: (entry: SearchEntry) => void;
  /** Shows the page of the documentation an entry is read on. */
  onOpen: (pageId: number) => void;
  /** Offers what is done to a file: saving it, giving it another path, removing it. */
  onFile: (path: string) => void;
}

interface SearchPanelProps extends ResultActions {
  files: Project;
  language: string;
  texts: StudioTexts;
  /** Goes back to the documentation. */
  onClose: () => void;
}

/** One thing the search found, and the buttons of what is done with it. */
function Result({ entry, texts, onEdit, onOpen, onFile }: Readonly<ResultActions & { entry: SearchEntry; texts: StudioTexts }>) {
  const { opens } = entry;
  const filePath = entry.ref.kind === "file" ? entry.ref.path : undefined;
  return (
    <li className={styles.result}>
      <span className={styles.resultText}>
        <span className={styles.resultTitle}>{entry.title}</span>
        <span className={styles.resultDetail}>{entry.detail}</span>
      </span>
      <span className={styles.actionGroup}>
        {opens !== undefined && (
          <button type="button" className={styles.controlButton} aria-label={`${texts.open}: ${entry.title}`} onClick={() => onOpen(opens)}>
            <FiExternalLink aria-hidden />{texts.open}
          </button>
        )}
        {!entry.isBinary && (
          <button type="button" className={styles.controlButton} aria-label={`${texts.edit}: ${entry.title}`} onClick={() => onEdit(entry)}>
            <FiEdit2 aria-hidden />{texts.edit}
          </button>
        )}
        {filePath !== undefined && (
          <button type="button" className={styles.iconButton} aria-label={`${texts.fileActions}: ${entry.title}`} title={texts.fileActions} aria-haspopup="dialog"
            onClick={() => onFile(filePath)}>
            <FiMoreHorizontal aria-hidden />
          </button>
        )}
      </span>
    </li>
  );
}

/** Finds anything of the documentation by what it says: containers, pages, menu items, settings and files. */
export function SearchPanel({ files, language, texts, onClose, ...actions }: Readonly<SearchPanelProps>) {
  const [query, setQuery] = useState("");
  const asked = useDeferredValue(query);
  const found = useMemo(() => searchProject(files, asked, language), [files, asked, language]);
  const listed = found.slice(0, RESULT_LIMIT);

  const panel = useRef<HTMLElement>(null);

  // Escape goes back to the documentation, from the field and from anything that was found.
  useEffect(() => {
    const element = panel.current;
    if (!element) return undefined;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") onClose();
    };
    element.addEventListener("keydown", onKeyDown);
    return () => element.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  // The documentation under the search keeps the place it was read at, and does not scroll with it.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <section ref={panel} className={styles.search} role="tabpanel" aria-label={texts.search}>
      <div className={styles.searchBar}>
        <input type="search" className={styles.searchInput} aria-label={texts.search} placeholder={texts.searchPlaceholder} value={query} autoFocus
          onChange={event => setQuery(event.target.value)} />
        <output className={styles.hint}>
          {found.length === 0 ? texts.noResults : fill(texts.results, { count: found.length })}
          {found.length > listed.length && ` ${fill(texts.moreResults, { count: listed.length })}`}
        </output>
      </div>
      {GROUP_ORDER.map((group) => {
        const entries = listed.filter(entry => entry.group === group);
        if (entries.length === 0) return null;
        return (
          <section key={group} className={styles.resultGroup} aria-label={texts.groups[group]}>
            <h2 className={styles.resultHeading}>{texts.groups[group]}</h2>
            <ul className={styles.results}>
              {entries.map((entry, position) => <Result key={`${entry.title}\n${entry.detail}\n${position}`} entry={entry} texts={texts} {...actions} />)}
            </ul>
          </section>
        );
      })}
    </section>
  );
}
