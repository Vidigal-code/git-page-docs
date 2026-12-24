"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { FiArrowDown } from "@react-icons/all-files/fi/FiArrowDown";
import { FiArrowUp } from "@react-icons/all-files/fi/FiArrowUp";
import { FiBold } from "@react-icons/all-files/fi/FiBold";
import { FiCode } from "@react-icons/all-files/fi/FiCode";
import { FiCopy } from "@react-icons/all-files/fi/FiCopy";
import { FiCornerUpLeft } from "@react-icons/all-files/fi/FiCornerUpLeft";
import { FiCornerUpRight } from "@react-icons/all-files/fi/FiCornerUpRight";
import { FiImage } from "@react-icons/all-files/fi/FiImage";
import { FiItalic } from "@react-icons/all-files/fi/FiItalic";
import { FiLayout } from "@react-icons/all-files/fi/FiLayout";
import { FiLink } from "@react-icons/all-files/fi/FiLink";
import { FiPlus } from "@react-icons/all-files/fi/FiPlus";
import { FiTrash2 } from "@react-icons/all-files/fi/FiTrash2";
import { isButtonAddress } from "@/entities/docs";
import { ModalSelect } from "@/shared/ui/modal-select";
import { SelectionDialog, readThemeVars } from "@/shared/ui/selection-dialog";
import { fill, type StudioTexts } from "../../content";
import type { Choice } from "../../model/form";
import { ADDED_KINDS, type AddedKind } from "../../model/in-place/added-blocks";
import type { TextMark, TextPicture, TextRange } from "../../model/in-place/text-runs";
import { StudioError, isOneOf } from "../../model/project";
import { ChoiceButton } from "../field-pickers";
import { SmallDialog } from "../small-dialog";
import studio from "../studio.module.css";
import { InPlaceBar, type BarAction, type BarSubject } from "./in-place-bar";
import { AlignButtons } from "./setting-controls";
import type { TextSession, TextState } from "./text-session";

/** The levels of a heading; a paragraph has none. */
const LEVELS = [0, 1, 2, 3, 4, 5, 6] as const;
/** What is put after a text besides another text. */
const OTHER_KINDS = ["picture", "button"] as const;
type AfterText = AddedKind | (typeof OTHER_KINDS)[number];
const AFTER_TEXT: readonly AfterText[] = [...ADDED_KINDS, ...OTHER_KINDS];
/** The same after what no other text is like: a program, a piece of HTML and a line across the page. */
const AFTER_SOURCE: readonly AfterText[] = AFTER_TEXT.filter(kind => kind !== "like");

const isStruck = (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4 12h16M17 7a4 4 0 0 0-4-3h-2a4 4 0 0 0-4 4M7 17a4 4 0 0 0 4 3h2a4 4 0 0 0 4-4" />
  </svg>
);

/** What a dialog of the bar asks about the text, and the letters it is asked about. */
interface Asked {
  what: "link" | "picture" | "pictureAfter";
  range: TextRange;
}

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  isRequired?: boolean;
  /** What the field is chosen from, besides being written. */
  children?: ReactNode;
}

function DialogField({ label, value, onChange, isRequired = false, children }: Readonly<FieldProps>) {
  return (
    <div className={studio.field}>
      <span className={studio.fieldName} aria-hidden>{label}</span>
      <div className={studio.fieldControl}>
        <input type="text" className={studio.input} aria-label={label} value={value} required={isRequired} spellCheck={false} onChange={event => onChange(event.target.value)} />
        {children}
      </div>
    </div>
  );
}

interface LinkDialogProps {
  texts: StudioTexts;
  /** The address the text leads to now. */
  address: string | undefined;
  /** What the documentation has for a text to lead to. */
  destinationsOf: () => readonly Choice[];
  /** What it throws is why the text cannot lead there. */
  onLink: (address: string | null) => void;
  /** Has to be the same function between renders. */
  onCancel: () => void;
}

/** Asks where a text leads: a page, a point of this one or any address. */
function LinkDialog({ texts, address, destinationsOf, onLink, onCancel }: Readonly<LinkDialogProps>) {
  const [written, setWritten] = useState(address ?? "");
  const [destinations] = useState(destinationsOf);
  const words = texts.inPlace;
  return (
    <SmallDialog title={words.link} submitLabel={words.done} texts={texts} onSubmit={() => onLink(written.trim())} onCancel={onCancel}>
      <DialogField label={words.address} value={written} onChange={setWritten} isRequired>
        <ChoiceButton label={words.address} texts={texts} value={written} choices={destinations} isDisabled={destinations.length === 0} onChoose={setWritten} />
      </DialogField>
      <p className={studio.hint}>{words.addressHint}</p>
      {address !== undefined && <button type="button" className={studio.button} onClick={() => onLink(null)}>{words.linkRemove}</button>}
    </SmallDialog>
  );
}

/** Asks for a picture: where it is, and what it shows for who does not see it. */
function PictureDialog({ texts, onPicture, onCancel }: Readonly<{ texts: StudioTexts; onPicture: (picture: TextPicture) => void; onCancel: () => void }>) {
  const [address, setAddress] = useState("");
  const [text, setText] = useState("");
  const words = texts.inPlace;
  return (
    <SmallDialog title={words.picture} submitLabel={words.done} texts={texts} onSubmit={() => onPicture({ address: address.trim(), text: text.trim() })} onCancel={onCancel}>
      <DialogField label={words.pictureAddress} value={address} onChange={setAddress} isRequired />
      <DialogField label={words.pictureText} value={text} onChange={setText} />
    </SmallDialog>
  );
}

interface TextBarProps {
  subject: BarSubject;
  texts: StudioTexts;
  session: TextSession;
  state: TextState;
  /** What the documentation has for a text to lead to. */
  destinationsOf: () => readonly Choice[];
  /** Goes from the text to the container it is of, to change that. */
  onContainer: () => void;
  /** Adds a button to that container. */
  onAddButton: () => void;
  onLeave: () => void;
  onClose: () => void;
}

/** The bar of a text that is being written: its kind, its marks, its side, and what is done to the whole of it. */
export function TextBar({ subject, texts, session, state, destinationsOf, onContainer, onAddButton, onLeave, onClose }: Readonly<TextBarProps>) {
  const words = texts.inPlace;
  const { range, abilities, hasMarks, marks, link } = state;
  const [asked, setAsked] = useState<Asked | null>(null);
  /** The theme of the list of what is added while it is open: it is drawn outside the themed page. */
  const [listTheme, setListTheme] = useState<CSSProperties | null>(null);
  const [cancel] = useState(() => () => setAsked(null));
  const addedKinds = hasMarks ? AFTER_TEXT : AFTER_SOURCE;

  /** Does something to the text, with the letters that were chosen when it was asked for. */
  const act = (change: () => void, chosen = range): void => {
    session.resume(chosen);
    change();
  };
  /** Does what a dialog asked. The dialog is gone first, since it gives the focus back; no key comes between the two. */
  const answer = (change: () => void, chosen = range): void => {
    flushSync(() => {
      setAsked(null);
      setListTheme(null);
    });
    act(change, chosen);
  };
  const markAction = (mark: TextMark, label: string, icon: ReactNode, isMain = false): BarAction => ({
    id: mark, label, icon, isMain, isPressed: marks.has(mark), onAct: () => act(() => session.mark(mark)),
  });
  const add = (kind: AfterText): void => {
    if (kind === "button") onAddButton();
    else if (kind === "picture") setAsked({ what: "pictureAfter", range });
    else answer(() => session.add(kind));
  };

  const ofLetters: BarAction[] = [
    markAction("strong", words.bold, <FiBold aria-hidden />, true),
    markAction("em", words.italic, <FiItalic aria-hidden />, true),
    markAction("del", words.strike, isStruck),
    markAction("code", words.code, <FiCode aria-hidden />),
    { id: "link", label: words.link, icon: <FiLink aria-hidden />, isMain: true, isPressed: link !== undefined, onAct: () => setAsked({ what: "link", range }) },
    { id: "picture", label: words.picture, icon: <FiImage aria-hidden />, onAct: () => setAsked({ what: "picture", range }) },
  ];
  const actions: BarAction[] = [
    ...(hasMarks ? ofLetters : []),
    { id: "add", label: words.addAfter, icon: <FiPlus aria-hidden />, isMain: true, onAct: () => setListTheme(readThemeVars(session.element)) },
    { id: "duplicate", label: texts.duplicate, icon: <FiCopy aria-hidden />, onAct: () => act(() => session.copy()) },
    { id: "moveUp", label: texts.moveUp, icon: <FiArrowUp aria-hidden />, isDisabled: !abilities.canMoveUp, onAct: () => act(() => session.move(-1)) },
    { id: "moveDown", label: texts.moveDown, icon: <FiArrowDown aria-hidden />, isDisabled: !abilities.canMoveDown, onAct: () => act(() => session.move(1)) },
    { id: "remove", label: texts.remove, icon: <FiTrash2 aria-hidden />, isMain: true, onAct: () => act(() => session.remove()) },
    { id: "undo", label: texts.undo, icon: <FiCornerUpLeft aria-hidden />, isDisabled: !state.canUndo, onAct: () => act(() => session.undo()) },
    { id: "redo", label: texts.redo, icon: <FiCornerUpRight aria-hidden />, isDisabled: !state.canRedo, onAct: () => act(() => session.redo()) },
    { id: "container", label: words.parts.container, icon: <FiLayout aria-hidden />, onAct: onContainer },
  ];

  const dialog = (): ReactNode => {
    if (asked?.what === "link") {
      return (
        <LinkDialog texts={texts} address={link?.address} destinationsOf={destinationsOf} onCancel={cancel}
          onLink={(address) => {
            if (address !== null && !isButtonAddress(address)) throw new StudioError("invalidAddress", address);
            answer(() => session.link(address), asked.range);
          }} />
      );
    }
    if (!asked) return undefined;
    return (
      <PictureDialog texts={texts} onCancel={cancel}
        onPicture={picture => answer(() => {
          if (asked.what === "pictureAfter") session.add("text");
          session.picture(picture);
        }, asked.range)} />
    );
  };

  return (
    <>
      <InPlaceBar subject={subject} texts={texts} actions={actions} onLeave={onLeave} onClose={onClose} dialog={dialog()}>
        {hasMarks && (
          <ModalSelect label={words.textKind} closeLabel={texts.close} value={String(state.level ?? 0)} disabled={!abilities.canLevel}
            options={LEVELS.map(level => ({ id: String(level), label: level === 0 ? words.paragraph : fill(words.headingLevel, { level }) }))}
            onValueChange={level => act(() => session.level(Number(level)))} />
        )}
        {(hasMarks || abilities.canAlign) && (
          <AlignButtons label={words.settings.align} texts={texts} value={state.align ?? "left"} isDisabled={!abilities.canAlign}
            // A text is at the left while nothing says otherwise.
            onChoose={side => act(() => session.align(side === "left" ? undefined : side))} />
        )}
      </InPlaceBar>
      {listTheme && (
        <SelectionDialog title={words.addAfter} closeLabel={texts.close} selectedId="" themeVarsStyle={listTheme} onClose={() => setListTheme(null)}
          options={addedKinds.map(kind => ({ id: kind, label: words.added[kind] }))}
          onSelect={(kind) => {
            setListTheme(null);
            if (isOneOf(addedKinds, kind)) add(kind);
          }} />
      )}
    </>
  );
}
