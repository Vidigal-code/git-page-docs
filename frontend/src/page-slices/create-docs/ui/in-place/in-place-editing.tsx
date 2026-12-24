"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { FiArrowLeft } from "@react-icons/all-files/fi/FiArrowLeft";
import { FiArrowRight } from "@react-icons/all-files/fi/FiArrowRight";
import { FiCopy } from "@react-icons/all-files/fi/FiCopy";
import { FiEdit2 } from "@react-icons/all-files/fi/FiEdit2";
import { FiExternalLink } from "@react-icons/all-files/fi/FiExternalLink";
import { FiPlusSquare } from "@react-icons/all-files/fi/FiPlusSquare";
import { FiTrash2 } from "@react-icons/all-files/fi/FiTrash2";
import { CONTAINER_MODES, type ContainerMode } from "@/entities/docs";
import { fill, getStudioTexts } from "../../content";
import { projectLanguages } from "../../model/containers";
import type { Choice } from "../../model/form";
import { pageChoices } from "../../model/hints";
import { isKept, type ShownContainer } from "../../model/in-place/container-options";
import { buttonTarget, buttonsOf, pageOfButton, withButtonChange, type ButtonChange } from "../../model/in-place/page-buttons";
import { documentHeadings, pageHeadings } from "../../model/in-place/page-guide";
import { withPageSetting, type PagePart, type PagePartRef } from "../../model/in-place/page-settings";
import { containerText, fieldSaying, withContainerText, withFieldText, type TextField } from "../../model/in-place/page-texts";
import { containerPart } from "../../model/parts";
import { StudioError, isOneOf, type Project } from "../../model/project";
import type { SiteSection } from "../../model/site-sections";
import { containerActions } from "../block-controls";
import type { DoneText } from "../notice-bar";
import { pagePartTitle, pageTitle } from "../part-title";
import { useStudioScope } from "../studio-scope";
import type { PressedPlace } from "../use-click-edit";
import { ButtonTargetRows, type ButtonDestinations } from "./button-target-rows";
import type { BarAction, BarSubject } from "./in-place-bar";
import { PartBar } from "./part-bar";
import { articleOf, controlsIn, findPart, textStart, type Pressed } from "./pressed-part";
import { TextBar } from "./text-bar";
import { usePageChanges, type PageChangesOptions } from "./use-page-changes";
import { usePagePress, type PagePress } from "./use-page-press";
import { usePageWriting, type DrawnDocument } from "./use-page-writing";
import { useTextSteps } from "./use-text-steps";

/** The parts whose options are settings of the site, in the part of it they are edited with. */
const SITE_PARTS: Readonly<Partial<Record<PagePart, SiteSection>>> = { brand: "header", footer: "footer", breadcrumb: "navigation", documentNavigation: "navigation", backToTop: "navigation" };
/** What the options of the other parts are found by, among the ones of their container. */
const OPTION_NAMES: Readonly<Partial<Record<PagePart, string>>> = {
  title: "title", description: "description", guide: "routeGuide", actions: "actions", buttons: "buttons", pagination: "pagination", containerBackToTop: "backToTop",
};
/** The parts that are a text the page draws alone, which a press writes where it is. */
const WRITTEN_PARTS: ReadonlySet<PagePart> = new Set<PagePart>(["title", "description"]);
/** The list a file of cards keeps them in. */
const CARDS = "items";
const NONE = -1;

/** Something the page draws that is open to be changed, and what its bar starts with. */
interface OpenPart {
  ref: PagePartRef;
  /** Tells one opening from another, for each to start anew. */
  turn: number;
  /** Which of its links and buttons was pressed, by its place among them; -1 for a press on none. */
  control: number;
  takesFocus: boolean;
  startsOpen: boolean;
  /** Where in a container the press landed, for its editor to open there. */
  place?: PressedPlace;
  /** The style the page draws its containers with. */
  style: ContainerMode;
}

interface InPlaceEditingProps extends PageChangesOptions {
  /** The page whose parts are changed where it draws them. */
  region: RefObject<HTMLElement | null>;
  /** The bar of the studio, which stands at the end of the window over the page. */
  dock: RefObject<HTMLElement | null>;
  /** The documentation the page draws now: the one that is kept, once it is drawn. */
  drawn: Project | undefined;
  language: string;
  /** The page being read; null until the documentation says which. */
  pageId: number | null;
  done: (text: DoneText) => void;
  /** Told when something is pressed to be changed: what was open beside the page gives its place to it. */
  onOpen?: () => void;
}

/** The style a page draws its containers with. */
function drawnStyle(page: Element | null): ContainerMode {
  const style = page?.querySelector<HTMLElement>("[data-container-mode]")?.dataset.containerMode;
  return isOneOf(CONTAINER_MODES, style) ? style : "classic";
}

/** The place of a button in the list of its container; undefined for anything else. */
const placeOf = ({ part, name }: PagePartRef): number | undefined => (part === "buttons" && name !== undefined ? Number(name) : undefined);

/** A container alone, of something that says more of it. */
const shownContainer = ({ container, owner, block }: ShownContainer): ShownContainer => ({ container, ...(owner && { owner }), ...(block && { block }) });
const containerOf = (shown: ShownContainer): PagePartRef => ({ part: "container", ...shownContainer(shown) });

/**
 * The mode in which everything is changed where the page draws it: a press on
 * a text writes it there, and a press on anything else opens a bar beside it
 * with what is done to it. Each change is drawn at once and is one step that
 * can be undone.
 */
export function InPlaceEditing({ region, dock, files, drawn, language, pageId, apply, preview, done, report, onOpen }: Readonly<InPlaceEditingProps>) {
  const scope = useStudioScope();
  const { texts, names } = scope;
  const words = texts.inPlace;
  const [opened, setOpened] = useState<OpenPart | null>(null);
  /** The container of the document that is being written. */
  const [writtenIn, setWrittenIn] = useState<ShownContainer | null>(null);
  /** The document that was written last, as the page shows it until it draws the documentation again. */
  const left = useRef<DrawnDocument | null>(null);
  const changes = usePageChanges({ files, apply, preview, report });
  const { keep, latest } = changes;
  const writing = usePageWriting(region);
  const { written, end, writeField } = writing;
  useLayoutEffect(() => {
    left.current = null;
  }, [drawn]);

  const open = (ref: PagePartRef, start: Partial<Omit<OpenPart, "ref" | "turn" | "style">> = {}): void => {
    const style = drawnStyle(region.current);
    setOpened(before => ({ control: NONE, takesFocus: false, startsOpen: false, ...start, ref, style, turn: (before?.turn ?? 0) + 1 }));
  };
  /** Goes on with the bar that is open, for something else of the same kind. */
  const follow = (ref: PagePartRef): void => setOpened(before => before && { ...before, ref });
  const drawnPart = (ref: PagePartRef): HTMLElement | null => region.current && findPart(region.current, ref);
  const controlOf = ({ ref, control }: OpenPart): HTMLElement | undefined => {
    const element = drawnPart(ref);
    return element ? controlsIn(element)[control] : undefined;
  };
  const close = useCallback((): void => {
    end();
    setOpened(null);
  }, [end]);
  /** Closes the bar as its user asked: with a key, the focus goes back to what the bar was opened from. */
  const leave = (): void => {
    const pressed = opened?.takesFocus ? controlOf(opened) : undefined;
    close();
    pressed?.focus({ preventScroll: true });
  };

  /** Closes the bar of something that was hidden, and says so: it is not on the page to be pressed any more. */
  const hide = (): void => {
    close();
    done("wasHidden");
  };

  const writeText = ({ place, element, ...pressed }: Extract<Pressed, { kind: "text" }>, point: PagePress["point"]): void => {
    const shown = shownContainer(pressed);
    const { container } = shown;
    const article = element.closest<HTMLElement>("[data-markdown]");
    if (!article) return;
    const start = place < 0 ? "end" : textStart(element, point);
    setOpened(null);
    if (writing.isIn(article)) {
      writing.goTo(place, start);
      return;
    }
    end();
    const markdown = (): string => containerText(latest(), container, language) ?? "";
    setWrittenIn(shown);
    writing.writeDocument({
      article,
      markdown: markdown(),
      place,
      start,
      label: fill(words.writing, { name: pagePartTitle(containerOf({ container }), names) }),
      hint: words.writeHere,
      findAgain: () => {
        const again = region.current && articleOf(region.current, shown);
        return again ? { article: again, markdown: markdown() } : undefined;
      },
      onEnd: (written) => {
        keep(present => withContainerText(present, container, { language, text: written.markdown }));
        left.current = { article: written.article, markdown: markdown() };
      },
    });
  };

  /** Whether the page shows the text that was pressed in the document as it is by now: the one being written, the one that was just written, or one that nothing changed since it was drawn. */
  const isAsKept = (pressed: Pressed): boolean => {
    if (pressed.kind !== "text") return false;
    const { container, element } = pressed;
    const article = element.closest("[data-markdown]");
    if (article && writing.isIn(article)) return true;
    const shown = left.current?.article === article ? left.current?.markdown : drawn && containerText(drawn, container, language);
    return shown !== undefined && shown === containerText(latest(), container, language);
  };

  /** The field of its file that says the words that were pressed; undefined for words no field says, or more than one. */
  const fieldOf = ({ container, element, place }: Extract<Pressed, { kind: "words" }>): TextField | undefined => {
    const within = place.cardPosition === undefined ? undefined : [CARDS, place.cardPosition];
    return fieldSaying(latest(), container, { language, said: element.textContent ?? "", within });
  };

  const openPressed = ({ pressed, target, point, isKey }: PagePress): void => {
    onOpen?.();
    if (pressed.kind === "text") {
      writeText(pressed, point);
      return;
    }
    // It is read before what was being written ends, which may draw the page again.
    const start = pressed.kind === "container" ? "end" : textStart(pressed.element, point);
    const offset = start === "end" ? undefined : start.start;
    end();
    if (pressed.kind === "part") {
      const { ref, element } = pressed;
      const control = target.closest<HTMLElement>("a, button");
      open(ref, { takesFocus: isKey, control: control ? controlsIn(element).indexOf(control) : NONE });
      if (!WRITTEN_PARTS.has(ref.part)) return;
      writeField({
        element,
        offset,
        isOptional: true,
        label: fill(words.writing, { name: words.parts[ref.part] }),
        onEnd: (value) => {
          if (value === null) return;
          // One that is left with nothing to say is not shown, and says what it said when it is shown again.
          keep(present => withPageSetting(present, ref, value === "" ? { id: "visible", language, value: false } : { id: "text", language, value }));
          if (value === "") hide();
        },
      });
      return;
    }
    const { container, place } = pressed;
    open(containerOf(pressed), { takesFocus: isKey, place });
    if (pressed.kind === "container") return;
    const field = fieldOf(pressed);
    if (!field) return;
    writeField({
      element: pressed.element,
      offset,
      isOptional: field.isOptional,
      label: fill(words.writing, { name: words.text }),
      onEnd: text => text !== null && keep(present => withFieldText(present, container, { ...field, text })),
    });
  };

  const { letThrough, press } = usePagePress(region, {
    isDrawn: drawn === files,
    isWritten: writing.holds,
    isAsKept,
    onPress: openPressed,
    onOther: close,
  });
  useTextSteps(region, {
    textOf: writing.textOf,
    isWritable: pressed => pressed.kind === "text" || (pressed.kind === "part" && WRITTEN_PARTS.has(pressed.ref.part)) || (pressed.kind === "words" && fieldOf(pressed) !== undefined),
    press,
  });

  const isOpen = opened !== null || written !== null;
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event: KeyboardEvent): void => {
      // A dialog has its own way out, and what a key closed already is not closed twice.
      if (event.defaultPrevented || document.querySelector("dialog[open]")) return;
      if (event.key === "Escape") close();
      // From a text that is being written to its bar, without leaving the keyboard.
      else if (event.key === "F10" && event.altKey) document.querySelector<HTMLElement>("[data-in-place-bar] :is(button, select, input):not(:disabled)")?.focus();
      else return;
      event.preventDefault();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [close, isOpen]);

  const addButton = (within: ShownContainer): void => {
    end();
    const shown = shownContainer(within);
    const position = buttonsOf(latest(), shown).length;
    const labels = Object.fromEntries(projectLanguages(latest()).map(each => [each, getStudioTexts(each).inPlace.newButton]));
    keep(present => withButtonChange(present, shown, { kind: "add", labels, route: pageId ?? shown.container.id }));
    // What was added opens at once, for what it says and where it leads to be told.
    open({ part: "buttons", name: String(position), ...shown }, { startsOpen: true });
  };

  const pagesOf = useCallback((): Choice[] => pageChoices({ files, language, pageName: id => pageTitle(texts, id) }), [files, language, texts]);
  const headingsOf = useCallback((page: number): Choice[] => pageHeadings(files, page, language).map(({ id, text }) => ({ id, label: text })), [files, language]);
  /** What a link of a text can go to: a point of the text itself, or a page. */
  const linkChoices = ({ container }: ShownContainer) => (): Choice[] => [
    ...documentHeadings(files, container, language).map(({ id, text }) => ({ id: `#${encodeURIComponent(id)}`, label: `# ${text}` })),
    ...pagesOf().map(({ id, label }) => ({ id: `?${new URLSearchParams({ menu: language, lang: language, id })}`, label })),
  ];

  const pressAction = (part: OpenPart): BarAction[] => (part.control < 0 ? [] : [{
    id: "use", label: words.use, icon: <FiExternalLink aria-hidden />, isMain: true,
    onAct: () => {
      const control = controlOf(part);
      close();
      if (control) letThrough(() => control.click());
    },
  }]);

  const buttonActions = (ref: PagePartRef & ShownContainer, position: number): BarAction[] => {
    const change = (made: ButtonChange): void => keep(present => withButtonChange(present, ref, made));
    const move = (step: 1 | -1) => (): void => {
      change({ kind: "move", position, step });
      follow({ ...ref, name: String(position + step) });
    };
    return [
      { id: "add", label: words.addButton, icon: <FiPlusSquare aria-hidden />, onAct: () => addButton(ref) },
      {
        id: "duplicate", label: texts.duplicate, icon: <FiCopy aria-hidden />,
        onAct: () => {
          change({ kind: "copy", position });
          follow({ ...ref, name: String(position + 1) });
        },
      },
      { id: "moveBefore", label: words.moveBefore, icon: <FiArrowLeft aria-hidden />, isDisabled: position === 0, onAct: move(-1) },
      { id: "moveAfter", label: words.moveAfter, icon: <FiArrowRight aria-hidden />, isDisabled: position >= buttons.length - 1, onAct: move(1) },
      {
        id: "remove", label: texts.remove, icon: <FiTrash2 aria-hidden />, isMain: true,
        onAct: () => {
          change({ kind: "remove", position });
          close();
          done("removed");
        },
      },
    ];
  };

  const containerBar = (shown: ShownContainer, place: PressedPlace | undefined): BarAction[] => {
    const { container, block } = shown;
    const editor: BarAction = {
      id: "openEditor", label: words.openEditor, icon: <FiEdit2 aria-hidden />, isMain: true,
      onAct: () => {
        end();
        scope.edit(containerPart(container), { from: latest(), opensOn: "content", field: place?.card, at: place?.texts });
      },
    };
    const add: BarAction = { id: "addButton", label: words.addButton, icon: <FiPlusSquare aria-hidden />, isMain: true, onAct: () => addButton(shown) };
    // The bar above the container does the same, and the editor it opens is the one that opens here where the press landed.
    const others = containerActions(scope, container, block ?? { pageId: pageId ?? container.id }).filter(({ id }) => id !== "content");
    return [editor, add, ...others.map(action => ({ ...action, isMain: action.id === "visibility" || action.id === "remove" }))];
  };

  const openedRef = opened?.ref;
  const isThere = useMemo(() => openedRef !== undefined && isKept(files, openedRef), [files, openedRef]);
  const buttons = useMemo(() => {
    const { container, ...where } = openedRef ?? {};
    return openedRef && container && isThere && placeOf(openedRef) !== undefined ? buttonsOf(files, { container, ...where }) : [];
  }, [files, isThere, openedRef]);
  /** Opens the editor with everything that is set of a part. */
  const openAllOptions = ({ part, container }: PagePartRef): void => {
    end();
    const section = SITE_PARTS[part];
    if (section) scope.edit({ kind: "site", section }, { from: latest() });
    else if (container) scope.edit(containerPart(container), { from: latest(), field: OPTION_NAMES[part] });
  };
  const subjectOf = (name: string, targetOf: BarSubject["targetOf"], takesFocus: boolean): BarSubject => ({ name, region, dock, targetOf, takesFocus });

  if (written && writtenIn) {
    return (
      <TextBar key={`${writtenIn.container.type}:${writtenIn.container.id}`} subject={subjectOf(words.text, writing.elementOf, false)} texts={texts} session={written.session} state={written.state}
        destinationsOf={linkChoices(writtenIn)} onAddButton={() => addButton(writtenIn)} onLeave={writing.settle} onClose={close}
        onContainer={() => {
          end();
          open(containerOf(writtenIn));
        }} />
    );
  }
  // What was undone is not there to be changed any more; the last change may still be on its way here.
  if (!opened || !isThere) return null;
  const { ref, turn, takesFocus, startsOpen, style, place } = opened;
  const { container, owner, block } = ref;
  const shown = container && shownContainer({ container, owner, block });
  const position = placeOf(ref);
  const button = position === undefined ? undefined : buttons[position];
  if (position !== undefined && button === undefined) return null;
  const actionsOf = (): BarAction[] => {
    if (container && position !== undefined) return [...pressAction(opened), ...buttonActions({ ...ref, container }, position)];
    return shown && ref.part === "container" ? containerBar(shown, place) : pressAction(opened);
  };
  const destinations: ButtonDestinations | undefined = shown && { page: pageOfButton(shown), pagesOf, headingsOf };
  const rows = shown && destinations && button !== undefined && position !== undefined && (
    <ButtonTargetRows key={position} target={buttonTarget(button, language)} destinations={destinations} texts={texts}
      onWrite={target => keep(present => withButtonChange(present, shown, { kind: "target", position, language, target }))}
      onRefuse={address => address && report(new StudioError("invalidAddress", address))} />
  );
  return (
    <PartBar key={turn} subject={subjectOf(pagePartTitle(ref, names), () => writing.elementOf() ?? drawnPart(ref), takesFocus)} part={ref} style={style} files={files} names={names} changes={changes}
      actions={actionsOf()} rows={rows || undefined} startsOpen={startsOpen} onAllOptions={() => openAllOptions(ref)} onHidden={hide} onLeave={writing.settle} onClose={leave} />
  );
}
