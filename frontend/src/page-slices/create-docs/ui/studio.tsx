"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type CSSProperties, type DragEvent, type ReactNode, type RefObject } from "react";
import type { LoadedDocsData, LoadedLayouts } from "@/entities/docs";
import { ConfigErrorNotice, resolveConfigErrorLabels } from "@/features/config-error";
import { ConfirmPopup } from "@/shared/ui/confirm-popup/confirm-popup";
import { SelectionDialog, readThemeVars, type SelectionDialogOption } from "@/shared/ui/selection-dialog";
import { DocsShell, ShellHostProvider, forgetReaderChoices, type HostedSourceEdit, type ShellHost } from "@/widgets/docs-shell";
import { fill, getStudioTexts, problemText, type ExportFormat, type StudioTexts } from "../content";
import { archive } from "../model/archives";
import { addSequencePage, duplicateBlock, duplicateSequencePage, moveBlock, pageBlocks, removeBlock, removeWithPages, sequenceOf, type BlockPlace } from "../model/arrangement";
import {
  COMPOSED_PAGE,
  LANGUAGE,
  VERSION,
  addContainer,
  addVersion,
  listContainers,
  openingLanguage,
  projectLanguages,
  removeComposedPage,
  type AddableType,
  type ContainerRef,
  type NewContainer,
} from "../model/containers";
import { openingField, type PressedText, type Sheet, type SheetKind } from "../model/editor";
import type { ShownContainer } from "../model/in-place/container-options";
import { withPageSetting, type PagePartRef, type SettingReach } from "../model/in-place/page-settings";
import { encode, exportFolder, isWholeProject, mergeFiles, readFiles, removeFile, renameFile } from "../model/files";
import { exportedFiles, folderNames, withFolderNames, type FolderNames } from "../model/folders";
import type { Choice } from "../model/form";
import { documentHints, formHints, type HintSources } from "../model/hints";
import { addLanguage } from "../model/languages";
import { removeMenuRow, type MenuRow } from "../model/menu-rows";
import { isPartOfPage, readPart, writePart, type Part, type PartRef } from "../model/parts";
import { StudioError, blankProject, isJsonObject, isOneOf, siteName, type Project } from "../model/project";
import type { SearchEntry } from "../model/search";
import { commandOf } from "../model/shortcuts";
import { controlsOf } from "../model/site-controls";
import { withSourceEdit } from "../model/sources";
import { SITE_SECTIONS, writtenSiteDefaults, type SiteSection } from "../model/site-sections";
import { baseThemeOf, createTheme, importTheme, listThemes, offerThemes, removeTheme, type NewTheme } from "../model/themes";
import { useAskedLanguage } from "../model/use-asked-language";
import { useInPlaceSteps } from "../model/use-in-place-steps";
import { useProjectHistory } from "../model/use-project-history";
import { useStudioDocs } from "../model/use-studio-docs";
import { AddDialog } from "./add-dialog";
import { BlockControls, MenuItemControls, PageControls } from "./block-controls";
import { download, isTypingIn, openLanguage, openPage, shownTheme } from "./browser";
import { CardControls, CardListControls } from "./card-controls";
import type { ControlAction } from "./container-controls";
import { ControlList } from "./control-list";
import { Dock, MORE_ACTIONS, dockLabel, type DockAction, type StudioMode, type StudioView } from "./dock";
import { FoldersDialog } from "./folders-dialog";
import { InPlaceEditing } from "./in-place/in-place-editing";
import { VisibilityPanel } from "./in-place/visibility-panel";
import { JsonForm, type JsonFormProps } from "./json-form";
import { NameDialog } from "./name-dialog";
import { NewThemeDialog } from "./new-theme-dialog";
import { NoticeBar, type DoneText, type Notice } from "./notice-bar";
import { PartEditor, type PartEditorProps } from "./part-editor";
import { pageTitle, partTitle, type PartNames } from "./part-title";
import { PathDialog } from "./path-dialog";
import { SearchPanel } from "./search-panel";
import { ShellBoundary } from "./shell-boundary";
import { StudioScopeProvider, type ContainerPartRef, type DrawnRef, type EditOptions, type StudioScope } from "./studio-scope";
import { ThemeForm } from "./theme-form";
import { ThemesDialog } from "./themes-dialog";
import { useCardActions } from "./use-card-actions";
import { useClickEdit, type PressedPlace } from "./use-click-edit";
import { useFreshStart } from "./use-fresh-start";
import { usePressedInView } from "./use-pressed-in-view";
import { useSpokenLanguage } from "./use-spoken-language";
import { useThemeEditing } from "./use-theme-editing";
import styles from "./studio.module.css";

/** How long the studio says that something was done. */
const NOTICE_MS = 4000;
const EXPORT_FORMATS: readonly ExportFormat[] = ["zip", "rar", "7z", "folder"];
const EXPORT_NAME = "gitpagedocs";
const IMPORT_SOURCES = ["importFiles", "importFolder"] as const;
type ImportSource = (typeof IMPORT_SOURCES)[number];
/** What is done to a file, in the order it is offered. */
const FILE_ACTIONS = ["download", "rename", "remove"] as const;
type FileAction = (typeof FILE_ACTIONS)[number];

/** The lists a choice is made from, each in a dialog of its own. */
const CHOICE_KINDS = ["more", "export", "import"] as const;
type ChoiceKind = (typeof CHOICE_KINDS)[number];

/** What is open over the studio; one thing at a time. */
type Overlay =
  | { kind: "editor"; ref: PartRef; part: Part; field?: string; opensOn?: SheetKind; at?: readonly PressedText[] }
  | { kind: "remove"; ref: DrawnRef; place?: BlockPlace }
  | { kind: "removeRow"; row: MenuRow }
  | { kind: "removeTheme"; id: string }
  | { kind: "file" | "rename"; path: string }
  | { kind: "removeFile"; path: string }
  | { kind: "replace"; incoming: Project }
  | { kind: "reset" | "clear" }
  | { kind: "add" | "themes" | "newTheme" | "folders" }
  | { kind: "sequence"; ref: ContainerPartRef }
  | { kind: "visibility"; shown: ShownContainer }
  | { kind: "actions"; title: string; actions: readonly ControlAction[] }
  | { kind: "contentOf"; pages: readonly ContainerRef[] }
  | { kind: ChoiceKind };

/** A list a choice is made from: its heading, what it offers and what is done with what was chosen. */
interface Choices {
  title: string;
  options: readonly SelectionDialogOption[];
  /** The option that is turned on now, of a list that has one. */
  selected?: string;
  choose: (id: string) => void;
}

/** What the studio asks before it does something that takes a lot away: the texts of the question and of its button. */
const CONFIRMATIONS = {
  reset: { title: "resetTitle", description: "resetText", confirm: "reset" },
  clear: { title: "clearTitle", description: "clearText", confirm: "clear" },
  remove: { title: "removeTitle", description: "removeText", confirm: "remove" },
  // A menu has many rows that look alike, so the question says which one was pressed.
  removeRow: { title: "removeRowTitle", description: "removeRowText", confirm: "remove" },
  removeTheme: { title: "removeTitle", description: "removeThemeText", confirm: "remove" },
  removeFile: { title: "removeFileTitle", description: "removeFileText", confirm: "remove" },
  replace: { title: "replaceTitle", description: "replaceText", confirm: "replace" },
} as const;
type Confirmation = Extract<Overlay, { kind: keyof typeof CONFIRMATIONS }>;

const isConfirmation = (overlay: Overlay): overlay is Confirmation => overlay.kind in CONFIRMATIONS;
const isExportFormat = (value: string): value is ExportFormat => isOneOf(EXPORT_FORMATS, value);
const isImportSource = (value: string): value is ImportSource => isOneOf(IMPORT_SOURCES, value);
const isDockAction = (value: string): value is DockAction => isOneOf(MORE_ACTIONS, value);
const isFileAction = (value: string): value is FileAction => isOneOf(FILE_ACTIONS, value);
const isChoiceKind = (value: string): value is ChoiceKind => isOneOf(CHOICE_KINDS, value);
const isSection = (value: string): value is SiteSection => isOneOf(SITE_SECTIONS, value);
const isCancelled = (reason: unknown): boolean => reason instanceof DOMException && reason.name === "AbortError";
const hasPages = (data: LoadedDocsData | null | undefined): data is LoadedDocsData => (data?.pages?.length ?? 0) > 0;
const fileName = (path: string): string => path.slice(path.lastIndexOf("/") + 1);
const renderThemeForm = (form: JsonFormProps): ReactNode => <ThemeForm {...form} />;

/** Something read of the documentation once for each thing it is asked of, however often the bars of a page ask. */
function readOnce<Asked, Key, Read extends object>(keyOf: (asked: Asked) => Key, read: (asked: Asked) => Read): (asked: Asked) => Read {
  const known = new Map<Key, Read>();
  return (asked) => {
    const key = keyOf(asked);
    const found = known.get(key) ?? read(asked);
    known.set(key, found);
    return found;
  };
}

/** The controls the studio puts in the documentation it hosts. They are the same for every documentation, so none is drawn again for them. */
const HOST_CONTROLS = {
  containerControls: container => <BlockControls container={container} />,
  cardControls: card => <CardControls card={card} />,
  cardListControls: list => <CardListControls list={list} />,
  pageControls: pageId => <PageControls pageId={pageId} />,
  menuItemControls: item => <MenuItemControls item={item} />,
} satisfies ShellHost;

export interface StudioProps {
  /** The official documentation, which the studio opens with and goes back to. */
  initial: Project;
  /** The official layouts, which a documentation with no themes of its own is drawn with. */
  layouts: LoadedLayouts;
}

/**
 * The documentation studio: the documentation itself, drawn as its site draws
 * it, with the controls that edit, copy, move and remove each of its
 * containers and each item of its menu; a search of everything it has; and a
 * bar that edits each part of the site, adds, imports, exports, undoes and
 * starts again. What is saved stays in the browser between visits.
 */
export function Studio({ initial, layouts }: Readonly<StudioProps>) {
  const [shellLanguage, setShellLanguage] = useState<string | null>(null);
  const [shellPage, setShellPage] = useState<number | null>(null);
  const [view, setView] = useState<StudioView>("documentation");
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  /** The documentation with the part being edited as its editor has it; null while nothing is written that was not saved. */
  const [draft, setDraft] = useState<Project | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [dragged, setDragged] = useState<BlockPlace | null>(null);
  /** What a press on the documentation does; null leaves it to be used as its reader uses it. */
  const [mode, setMode] = useState<StudioMode | null>("clickEdit");
  const [dialogTheme, setDialogTheme] = useState<CSSProperties>({});
  const rootRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLElement>(null);
  const filesInput = useRef<HTMLInputElement>(null);
  const folderInput = useRef<HTMLInputElement>(null);
  const askedLanguage = useAskedLanguage();

  const report = useCallback((reason: unknown) => {
    if (!isCancelled(reason)) setNotice({ kind: "problem", reason });
  }, []);
  const { files, isRestored, canUndo, canRedo, apply, undo, redo } = useProjectHistory(initial, report);
  // What is being written is drawn at once; the documentation itself changes when it is saved.
  const { data, drawn, problem: docsProblem } = useStudioDocs(isRestored ? draft ?? files : null, layouts);
  const { visit, isAwaited, startOver } = useFreshStart(drawn === files);
  // The studio speaks the language of the documentation it shows; with no page to show, the one the address or the site names.
  const language = shellLanguage ?? askedLanguage ?? openingLanguage(files);
  const spokenLanguage = useSpokenLanguage(language);
  const texts: StudioTexts = getStudioTexts(spokenLanguage);
  const themeList = useMemo(() => listThemes(files, layouts), [files, layouts]);
  const names = useMemo<PartNames>(() => ({ texts, containers: listContainers(files), themes: themeList, language }), [files, language, texts, themeList]);
  /** What each page shows, and the pages each container shows one at a time, read once for each documentation. */
  const blocksOf = useMemo(() => readOnce((pageId: number) => pageId, pageId => pageBlocks(files, pageId)), [files]);
  const pagesOf = useMemo(() => readOnce((ref: ContainerRef) => `${ref.type}:${ref.id}`, ref => sequenceOf(files, ref)), [files]);
  const editor = overlay?.kind === "editor" ? overlay : null;
  const { shownThemeId, onSheet, chooseTheme } = useThemeEditing(data?.layoutsConfig.layouts, editor);

  /** Shows one thing over the studio, or nothing. What an editor was showing of a part that was not saved leaves the page with it. */
  const show = useCallback((next: Overlay | null) => {
    setDraft(null);
    setOverlay(next);
  }, []);
  const closeOverlay = useCallback(() => show(null), [show]);
  /** Opens something over the studio, drawn with the theme the page has now. */
  const open = useCallback((next: Overlay) => {
    if (rootRef.current) setDialogTheme(readThemeVars(rootRef.current));
    show(next);
  }, [show]);
  const done = useCallback((text: DoneText) => setNotice({ kind: "done", text }), []);
  const undoStep = useCallback(() => {
    undo();
    done("undone");
  }, [done, undo]);
  const { applyInPlace, stepBack } = useInPlaceSteps({ files, drawn, apply, undo: undoStep });
  /** Does something to the documentation and says that it was done; what could not be done is said instead. */
  const attempt = useCallback((act: () => DoneText) => {
    try {
      done(act());
    } catch (reason) {
      report(reason);
    }
  }, [done, report]);

  useEffect(() => {
    if (notice?.kind !== "done") return undefined;
    const timer = window.setTimeout(() => setNotice(null), NOTICE_MS);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const edit = useCallback((ref: PartRef, { from = files, field, opensOn, at }: EditOptions = {}) => {
    try {
      const part = readPart(from, ref);
      open({ kind: "editor", ref, part, field: openingField(ref, part, { field, opensOn }), opensOn, at });
    } catch (reason) {
      // What was asked from a dialog is said with nothing over it: a dialog covers where the studio says what went wrong.
      show(null);
      report(reason);
    }
  }, [files, open, report, show]);

  /** What the page being read shows: its containers, and every page of the ones that show several one at a time. */
  const readPages = useMemo(() => (shellPage === null ? [] : blocksOf(shellPage).blocks.flatMap(pagesOf)), [blocksOf, pagesOf, shellPage]);

  const act = useCallback((action: DockAction) => {
    if (isSection(action)) {
      edit({ kind: "site", section: action });
      return;
    }
    const actions: Record<Exclude<DockAction, SiteSection>, () => void> = {
      undo: stepBack,
      redo: () => {
        redo();
        done("redone");
      },
      // What the page shows is edited at once; a page that shows several asks which. From then on a press on the page opens the same editor.
      content: () => {
        setMode("content");
        if (readPages.length === 1) edit({ kind: "container", type: readPages[0].type, id: readPages[0].id }, { opensOn: "content" });
        else if (readPages.length > 1) open({ kind: "contentOf", pages: readPages });
      },
      clickEdit: () => setMode(current => (current === "clickEdit" ? null : "clickEdit")),
      menu: () => edit({ kind: "menu" }),
      settings: () => edit({ kind: "site" }),
      themes: () => open({ kind: "themes" }),
      add: () => open({ kind: "add" }),
      import: () => open({ kind: "import" }),
      export: () => open({ kind: "export" }),
      reset: () => open({ kind: "reset" }),
      clear: () => open({ kind: "clear" }),
    };
    actions[action]();
  }, [done, edit, open, readPages, redo, stepBack]);

  /** Opens what a container shows, to be written where it was pressed: at the card of a list, and where its text says what the press landed on. */
  const editContent = useCallback((ref: ContainerRef, { card, texts: at }: PressedPlace) => (
    edit({ kind: "container", type: ref.type, id: ref.id }, { opensOn: "content", field: card, at })
  ), [edit]);
  /** Whether nothing is open over the studio: the list of what is shown stands beside the page, which is used as before. */
  const isUncovered = overlay === null || overlay.kind === "visibility";
  // A press edits the page then: an editor that is open keeps what it has until it is saved or left.
  const hearsPresses = view === "documentation" && isUncovered;
  useClickEdit(liveRef, mode === "content" && hearsPresses, editContent);

  /** Keeps the text of a program or of a diagram that was edited where its container is drawn. */
  const keepSource = useCallback((edited: HostedSourceEdit) => attempt(() => {
    // The text is written into the documentation as it is by now: the container that hands it over may be leaving the page.
    applyInPlace(present => withSourceEdit(present, edited.origin, edited.source));
    return "saved";
  }), [applyInPlace, attempt]);

  const disabledActions = useMemo(() => {
    const disabled = new Set<DockAction>();
    if (!canUndo) disabled.add("undo");
    if (!canRedo) disabled.add("redo");
    if (readPages.length === 0 || view === "search") disabled.add("content");
    return disabled;
  }, [canRedo, canUndo, readPages, view]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (!isUncovered || event.defaultPrevented) return;
      const command = commandOf(event, isTypingIn(event.target));
      if (!command || command === "save") return;
      event.preventDefault();
      if (command === "search") setView("search");
      else if (!disabledActions.has(command)) act(command);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [act, disabledActions, isUncovered]);

  const save = (part: Part): void => {
    if (!editor) return;
    apply(writePart(files, editor.ref, part));
    // A theme that was edited stays on the page once it is saved.
    if (shownThemeId !== undefined) chooseTheme(shownThemeId);
    done("saved");
    closeOverlay();
  };

  const createContainer = (type: NewContainer["type"], title: string): void => {
    const added = addContainer(files, { type, title, languages: projectLanguages(files) });
    apply(added.files);
    setView("documentation");
    openPage(added.id, language);
    // What was added opens at once, for its content to be written.
    edit(type === COMPOSED_PAGE ? { kind: "page", id: added.id } : { kind: "container", type, id: added.id }, { from: added.files, opensOn: "content" });
  };

  /** Writes the documentation in one more language, and shows it there. */
  const createLanguage = (code: string): void => {
    const added = addLanguage(files, { code, from: language });
    apply(added.files);
    openLanguage(added.code);
    closeOverlay();
  };

  const createVersion = (name: string): void => {
    apply(addVersion(files, name));
    closeOverlay();
  };

  const create = (type: AddableType, title: string): void => {
    if (type === VERSION) createVersion(title);
    else if (type === LANGUAGE) createLanguage(title);
    else createContainer(type, title);
    done("added");
  };

  /** Adds a page to the ones a container shows one at a time, and opens it to be written. */
  const createSequencePage = (ref: ContainerPartRef, title: string): void => {
    const added = addSequencePage(files, ref, title);
    apply(added.files);
    done("added");
    edit({ kind: "container", type: ref.type, id: added.id }, { from: added.files, opensOn: "content" });
  };

  /** Makes a theme of the project. The page is drawn with it from that moment on, and it opens to be edited. */
  const createOwnTheme = (theme: NewTheme): void => {
    const made = createTheme(files, layouts, theme);
    apply(made.files);
    chooseTheme(made.id);
    done("added");
    edit({ kind: "theme", id: made.id }, { from: made.files });
  };

  const offerOfficialThemes = (ids: string[]): void => {
    apply(offerThemes(files, layouts, ids));
    done("saved");
    closeOverlay();
  };

  const nameFolders = (folders: FolderNames): void => {
    apply(withFolderNames(files, folders));
    done("saved");
    closeOverlay();
  };

  const rename = (from: string, to: string): void => {
    apply(renameFile(files, from, to));
    done("renamed");
    closeOverlay();
  };

  /** Hands a file of the documentation to the browser, to be saved as it is. */
  const saveFile = (path: string): void => {
    const body = files[path];
    if (body === undefined) {
      report(new StudioError("unknownPart", path));
      return;
    }
    download(new Blob([typeof body === "string" ? body : new Uint8Array(body)]), fileName(path));
    done("exported");
  };

  const importFiles = async (input: File[]): Promise<void> => {
    if (input.length === 0 || isBusy) return;
    setIsBusy(true);
    try {
      const incoming = await readFiles(input);
      if (isWholeProject(incoming)) {
        // A whole documentation takes the place of the one being written, which is asked first.
        open({ kind: "replace", incoming });
        return;
      }
      // What was brought in joins the documentation as it is by now: it may have changed while the files were read.
      apply(present => mergeFiles(present, incoming, language));
      done("imported");
    } catch (reason) {
      report(reason);
    } finally {
      setIsBusy(false);
    }
  };

  const exportAs = async (format: ExportFormat): Promise<void> => {
    try {
      // What builds the JSON context is asked for when a documentation is exported, and not before.
      const { withJsonContexts } = await import("../model/json-context");
      // Each folder is written under the name the project gives it.
      const entries = encode(exportedFiles(await withJsonContexts(files)));
      if (format === "folder") await exportFolder(entries);
      else download(archive(entries, format), `${EXPORT_NAME}.${format}`);
      done("exported");
    } catch (reason) {
      report(reason);
    }
  };

  const onPicked = (event: ChangeEvent<HTMLInputElement>): void => {
    const input = Array.from(event.target.files ?? []);
    event.target.value = "";
    void importFiles(input);
  };
  /** Brings what the file of a template says in as a theme of the project, and draws the page with it. */
  const importOwnTheme = (text: string): void => {
    const brought = importTheme(files, layouts, text);
    apply(brought.files);
    chooseTheme(brought.id);
    done("imported");
  };
  const onDrop = (event: DragEvent<HTMLDivElement>): void => {
    if (event.dataTransfer.files.length === 0) return;
    event.preventDefault();
    // What is dropped while something is open over the studio is not brought in behind it.
    if (!overlay) void importFiles(Array.from(event.dataTransfer.files));
  };

  /** The themes the site offers, for the fields that name one. */
  const themes = useMemo<Choice[]>(() => themeList.filter(theme => theme.isOffered).map(theme => ({ id: theme.id, label: theme.name })), [themeList]);
  const siteDefaults = useMemo(writtenSiteDefaults, []);

  const cardActions = useCardActions({ files, isDrawn: drawn === files, language, texts, apply, attempt, edit });

  const scope = useMemo<StudioScope>(() => ({
    ...cardActions,
    askRowRemoval: row => open({ kind: "removeRow", row }),
    texts,
    names,
    blocksOf,
    pagesOf,
    dragged,
    setDragged,
    edit,
    showParts: shown => open({ kind: "visibility", shown }),
    askRemoval: (ref, place) => open({ kind: "remove", ref, place }),
    listActions: (title, actions) => open({ kind: "actions", title, actions }),
    duplicatePage: (owner, page) => attempt(() => {
      apply(duplicateSequencePage(files, owner, page).files);
      return "duplicated";
    }),
    duplicateBlock: place => attempt(() => {
      const copied = duplicateBlock(files, place);
      apply(copied.files);
      // A page of one container became a page made of it and of its copy, which is the one to read now.
      if (copied.id !== place.pageId) openPage(copied.id, language);
      return "duplicated";
    }),
    moveBlock: (place, to) => attempt(() => {
      apply(moveBlock(files, place.pageId, { from: place.position, to }));
      return "moved";
    }),
    askSequencePage: ref => open({ kind: "sequence", ref }),
  }), [apply, attempt, blocksOf, cardActions, dragged, edit, files, language, names, open, pagesOf, texts]);

  /** What a document with nothing written in it shows where its first text is written, as a text of its styles. */
  const blankHint = useMemo(() => ({ "--studio-blank": JSON.stringify(texts.inPlace.startWriting) }) as CSSProperties, [texts]);
  const isMenuAside = editor !== null && isPartOfPage(editor.ref);
  /** What the studio adds to the documentation it hosts, and what it is told by it. It stays the same, so the documentation is not drawn again for it. */
  const host = useMemo<ShellHost>(
    () => ({ ...HOST_CONTROLS, followsStartingLook: true, isMenuAside, shownThemeId, onLanguage: setShellLanguage, onPage: setShellPage, onSourceEdit: keepSource }),
    [isMenuAside, keepSource, shownThemeId],
  );

  /** The documentation as its site draws it. It is drawn again for another documentation alone: what opens over it and what the studio says leave it as it is. */
  const shell = useMemo(() => (hasPages(data) ? <DocsShell key={visit} data={data} /> : null), [data, visit]);

  usePressedInView(rootRef, liveRef, editor);
  const editedRef = editor?.ref;
  /** What the part of the site being edited draws, listed above the form of its settings. */
  const controls = controlsOf(editedRef?.kind === "site" ? editedRef.section : undefined);
  const renderSiteForm = (form: JsonFormProps): ReactNode => (
    <>
      {/* A filter narrows what is shown to the fields it finds. */}
      {form.filter.trim() === "" && <ControlList controls={controls} value={form.value} defaults={siteDefaults} texts={texts} onChange={form.onChange} />}
      <JsonForm {...form} />
    </>
  );
  /** The form of what is edited, for a part that has one of its own. */
  const renderForm = (): PartEditorProps["renderForm"] => {
    if (editedRef?.kind === "theme") return renderThemeForm;
    return controls.length > 0 ? renderSiteForm : undefined;
  };
  /** The two themes the site goes between are told apart by their modes. */
  const themeSheet = ({ value }: Sheet): string => texts.themeModes[isJsonObject(value) && value.mode === "light" ? "light" : "dark"];
  /** What the sheets of what is edited are called, for a part whose sheets are not the same file in each language. */
  const nameSheet = (): PartEditorProps["nameSheet"] => {
    if (editedRef?.kind === "theme") return themeSheet;
    return editedRef?.kind === "site" ? () => texts.versionSettings : undefined;
  };
  /** Draws the part being edited as its editor has it now. */
  const showDraft = useCallback((part: Part) => {
    if (editedRef) setDraft(writePart(files, editedRef, part));
  }, [editedRef, files]);
  /** What the forms of the part being edited are helped with: its own, and the ones of its files. */
  const hints = useMemo(() => {
    if (!editor) return null;
    const sources: HintSources = { files, ref: editor.ref, themes, siteDefaults, language, pageName: id => pageTitle(texts, id) };
    return { part: formHints(sources), documents: documentHints(sources) };
  }, [editor, files, language, siteDefaults, texts, themes]);

  const pickers: Record<ImportSource, RefObject<HTMLInputElement | null>> = { importFiles: filesInput, importFolder: folderInput };
  const choices: Record<ChoiceKind, Choices> = {
    more: {
      title: texts.actions,
      options: MORE_ACTIONS.map(action => ({ id: action, label: dockLabel(texts, action) })),
      selected: mode ?? undefined,
      choose: (action) => {
        if (isDockAction(action)) act(action);
      },
    },
    export: {
      title: texts.exportTitle,
      options: EXPORT_FORMATS.map(format => ({ id: format, label: texts.formats[format] })),
      choose: (format) => {
        if (isExportFormat(format)) void exportAs(format);
      },
    },
    import: {
      title: texts.import,
      options: IMPORT_SOURCES.map(source => ({ id: source, label: texts[source] })),
      choose: (source) => {
        if (isImportSource(source)) pickers[source].current?.click();
      },
    },
  };
  /** What is done to a file: it is saved at once, and the rest asks first. */
  const fileChoices = (path: string): Choices => {
    const actions: Record<FileAction, () => void> = {
      download: () => saveFile(path),
      rename: () => open({ kind: "rename", path }),
      remove: () => open({ kind: "removeFile", path }),
    };
    return {
      title: fill(texts.parts.file, { name: fileName(path) }),
      options: FILE_ACTIONS.map(action => ({ id: action, label: texts[action] })),
      choose: (action) => {
        if (isFileAction(action)) actions[action]();
      },
    };
  };
  /** The actions of a bar that has no room for them, the ones that can be done now. */
  const actionChoices = (title: string, actions: readonly ControlAction[]): Choices => {
    const offered = actions.filter(action => !action.isDisabled);
    return { title, options: offered.map(({ id, label }) => ({ id, label })), choose: id => offered.find(action => action.id === id)?.onAct() };
  };
  /** The containers of a page that shows several, for the one whose content is edited. */
  const contentChoices = (pages: readonly ContainerRef[]): Choices => ({
    title: texts.contentOf,
    options: pages.map((page, position) => ({ id: String(position), label: partTitle({ kind: "container", type: page.type, id: page.id }, names) })),
    choose: (position) => {
      const page = pages[Number(position)];
      if (page) edit({ kind: "container", type: page.type, id: page.id }, { opensOn: "content" });
    },
  });
  const choiceOf = (opened: Overlay | null): Choices | null => {
    if (opened?.kind === "file") return fileChoices(opened.path);
    if (opened?.kind === "actions") return actionChoices(opened.title, opened.actions);
    if (opened?.kind === "contentOf") return contentChoices(opened.pages);
    return opened && isChoiceKind(opened.kind) ? choices[opened.kind] : null;
  };
  const choice = choiceOf(overlay);

  const confirmation = overlay && isConfirmation(overlay) ? overlay : null;
  const question = CONFIRMATIONS[confirmation?.kind ?? "remove"];
  /** What is left when something the documentation draws is removed: a container is taken out of the place its page shows it in. */
  const without = ({ ref, place }: Extract<Confirmation, { kind: "remove" }>): Project => {
    if (ref.kind === "page") return removeComposedPage(files, ref.id);
    return place ? removeBlock(files, place) : removeWithPages(files, ref);
  };
  /** Puts another documentation in the place of this one. It starts as on a first visit, and so does the studio: with nothing that was chosen for the one before. */
  const startWith = (next: Project): void => {
    apply(next);
    for (const project of [files, next]) forgetReaderChoices(siteName(project));
    startOver(language);
    setView("documentation");
    setMode("clickEdit");
  };
  /** Does what a question was answered yes to; what it returns says what was done. */
  const answer = (asked: Confirmation): DoneText => {
    if (asked.kind === "remove") {
      apply(without(asked));
      return "removed";
    }
    if (asked.kind === "removeRow") {
      apply(removeMenuRow(files, asked.row));
      return "removed";
    }
    if (asked.kind === "removeTheme") {
      apply(removeTheme(files, layouts, asked.id));
      return "removed";
    }
    if (asked.kind === "removeFile") {
      apply(removeFile(files, asked.path));
      return "removed";
    }
    if (asked.kind === "replace") {
      startWith(asked.incoming);
      return "imported";
    }
    if (asked.kind === "reset") {
      startWith(initial);
      return "wasReset";
    }
    startWith(blankProject(files, texts.newName));
    return "cleared";
  };
  const confirm = (): void => {
    if (confirmation) attempt(() => answer(confirmation));
  };
  const isSearching = view === "search";
  /** Turns something the page shows on or off. The page says what it did, so nothing else does. */
  const showPart = (ref: PagePartRef, isShown: boolean, reach: SettingReach): void => {
    try {
      apply(withPageSetting(files, ref, { id: "visible", language, value: isShown, reach }));
    } catch (reason) {
      report(reason);
    }
  };

  const documentation = (): ReactNode => {
    if (data === undefined) return <output className={styles.state}>{texts.loading}</output>;
    if (data?.configError) {
      return <div className={styles.state}><ConfigErrorNotice error={data.configError} labels={resolveConfigErrorLabels(data.config.site.langmenu, language)} /></div>;
    }
    if (!hasPages(data)) {
      return (
        <div className={styles.state}>
          {docsProblem !== undefined && <p className={styles.problem} role="alert">{problemText(texts, docsProblem)}</p>}
          <h1 className={styles.stateTitle}>{texts.empty}</h1>
          <p className={styles.hint}>{texts.emptyHint}</p>
          <button type="button" className={styles.primaryButton} onClick={() => act("add")}>{texts.add}</button>
        </div>
      );
    }
    if (isAwaited) return <output className={styles.state} aria-label={texts.loading} />;
    return (
      <ShellBoundary resetKey={data} renderFallback={reason => <div className={styles.state}><p className={styles.problem} role="alert">{problemText(texts, reason)}</p></div>}>
        <StudioScopeProvider value={scope}><ShellHostProvider value={host}>{shell}</ShellHostProvider></StudioScopeProvider>
      </ShellBoundary>
    );
  };

  return (
    <div ref={rootRef} className={styles.studio} style={blankHint} data-editing={editor ? "" : undefined} data-mode={mode ?? undefined}
      onDragOver={event => event.preventDefault()} onDrop={onDrop}>
      <div ref={liveRef} className={styles.live} role="tabpanel" aria-label={texts.documentation} inert={isSearching && !editor}>{documentation()}</div>
      {mode === "clickEdit" && hearsPresses && !isAwaited && hasPages(data) && (
        // Another page, or another language, is another page to change: what was being written of the one before is kept.
        <StudioScopeProvider key={`${visit}:${language}:${shellPage}`} value={scope}>
          <InPlaceEditing region={liveRef} dock={dockRef} files={files} drawn={drawn} language={language} pageId={shellPage} apply={applyInPlace} preview={setDraft}
            done={done} report={report} onOpen={overlay ? closeOverlay : undefined} />
        </StudioScopeProvider>
      )}
      {isSearching && (
        // The search gives its place to the page while a part it found is edited, and has what was searched when the editor closes.
        <div hidden={editor !== null}>
          <SearchPanel files={files} language={language} texts={texts}
            onEdit={(entry: SearchEntry) => edit(entry.ref, { field: entry.field, opensOn: entry.opensOn })} onFile={path => open({ kind: "file", path })} onClose={() => setView("documentation")}
            onOpen={(pageId) => {
              setView("documentation");
              openPage(pageId, language);
            }} />
        </div>
      )}
      {(notice || isBusy) && <NoticeBar texts={texts} notice={notice} onClose={() => setNotice(null)} />}
      {isRestored && (
        <Dock ref={dockRef} view={view} mode={mode} texts={texts} disabled={disabledActions} isHidden={editor !== null} onView={setView} onAction={act}
          onMore={() => open({ kind: "more" })} />
      )}
      <input ref={filesInput} type="file" hidden multiple aria-label={texts.importFiles} onChange={onPicked} />
      <input ref={folderInput} type="file" hidden multiple aria-label={texts.importFolder} onChange={onPicked} {...{ webkitdirectory: "" }} />

      {editor && hints && (
        <PartEditor key={JSON.stringify(editor.ref)} title={partTitle(editor.ref, names)} part={editor.part} field={editor.field} opensOn={editor.opensOn} at={editor.at}
          hints={hints.part} documentHints={hints.documents} language={language} texts={texts} renderForm={renderForm()}
          nameSheet={nameSheet()} onSheet={onSheet} onDraft={showDraft} onSave={save} onCancel={closeOverlay} />
      )}
      {overlay?.kind === "visibility" && (
        <VisibilityPanel key={JSON.stringify(overlay.shown)} shown={overlay.shown} files={files} names={names} onShow={showPart} onClose={closeOverlay} />
      )}
      {overlay?.kind === "add" && <AddDialog texts={texts} language={spokenLanguage} onCreate={create} onCancel={closeOverlay} />}
      {overlay?.kind === "sequence" && (
        <NameDialog title={texts.sequenceTitle} label={texts.name} hint={texts.sequenceHint} texts={texts} onCancel={closeOverlay}
          onCreate={title => createSequencePage(overlay.ref, title)} />
      )}
      {overlay?.kind === "themes" && (
        <ThemesDialog texts={texts} themes={themeList} onSave={offerOfficialThemes} onCancel={closeOverlay}
          onNew={() => open({ kind: "newTheme" })} onImport={importOwnTheme} onFolders={() => open({ kind: "folders" })}
          onEdit={id => edit({ kind: "theme", id })} onRemove={id => open({ kind: "removeTheme", id })} />
      )}
      {overlay?.kind === "newTheme" && themeList.length > 0 && (
        <NewThemeDialog texts={texts} themes={themeList} startsFrom={baseThemeOf(files, themeList, shownTheme())} onCreate={createOwnTheme} onCancel={closeOverlay} />
      )}
      {overlay?.kind === "folders" && <FoldersDialog texts={texts} names={folderNames(files)} onSave={nameFolders} onCancel={closeOverlay} />}
      {overlay?.kind === "rename" && <PathDialog texts={texts} path={overlay.path} onRename={to => rename(overlay.path, to)} onCancel={closeOverlay} />}
      {choice && (
        // A list that takes the place of another, as the formats do when Export is chosen among the actions, is a dialog of its own.
        <SelectionDialog key={choice.title} title={choice.title} closeLabel={texts.close} selectedId={choice.selected ?? ""} themeVarsStyle={dialogTheme} onClose={closeOverlay}
          options={choice.options}
          onSelect={(chosen) => {
            closeOverlay();
            choice.choose(chosen);
          }} />
      )}
      <ConfirmPopup isOpen={confirmation !== null} onCancel={closeOverlay} cancelText={texts.cancel} onConfirm={confirm}
        title={fill(texts[question.title], { name: confirmation?.kind === "removeRow" ? confirmation.row.title : "" })}
        description={texts[question.description]} confirmText={texts[question.confirm]} />
    </div>
  );
}
