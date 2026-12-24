"use client";

import { createContext, useContext, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { FiArrowDown } from "@react-icons/all-files/fi/FiArrowDown";
import { FiArrowUp } from "@react-icons/all-files/fi/FiArrowUp";
import { FiChevronDown } from "@react-icons/all-files/fi/FiChevronDown";
import { FiChevronRight } from "@react-icons/all-files/fi/FiChevronRight";
import { FiCornerDownRight } from "@react-icons/all-files/fi/FiCornerDownRight";
import { FiCornerLeftUp } from "@react-icons/all-files/fi/FiCornerLeftUp";
import { FiPlus } from "@react-icons/all-files/fi/FiPlus";
import { FiTrash2 } from "@react-icons/all-files/fi/FiTrash2";
import { FiX } from "@react-icons/all-files/fi/FiX";
import { ModalSelect } from "@/shared/ui/modal-select";
import { fill, type StudioTexts } from "../content";
import { styleColor } from "../model/color-text";
import { fieldLabel, isFoundBy, labelOf, withMovedItem, withNestedItem, withNewItem, withUnnestedItem, withValueAt, withoutValueAt, type Choice, type FieldPath, type FormHints } from "../model/form";
import { readMeasure, type Measure } from "../model/measures";
import { isJsonObject, plainText, type JsonObject, type JsonValue } from "../model/project";
import { ChoiceButton, ColorInput, IconButton, RangeInput } from "./field-pickers";
import styles from "./studio.module.css";

/** An object with more keys than this starts closed, so a long form is read by its headings first. */
const OPEN_KEY_LIMIT = 8;
/** A text longer than this is written in a field of several lines. */
const LONG_TEXT = 60;
const ROOT: FieldPath = [];

interface FormScope {
  /** The whole value the form edits. */
  root: JsonValue;
  change: (next: JsonValue) => void;
  hints: FormHints;
  texts: StudioTexts;
  language: string;
  /** What the fields are filtered by, without capitals; empty for all of them. */
  filter: string;
  /** The fields that say something the page cannot be drawn with. */
  refused: readonly FieldPath[];
}

const FormScopeContext = createContext<FormScope | null>(null);

function useFormScope(): FormScope {
  const scope = useContext(FormScopeContext);
  if (!scope) throw new Error("A field has to be inside a form.");
  return scope;
}

/**
 * Whether the filter shows a field. What it found stays until the filter is
 * another: a field does not leave the form while it is being written because
 * it no longer says what was asked for.
 */
function useFound(filter: string, isMatch: boolean): boolean {
  const [found, setFound] = useState({ filter, isMatch });
  const isFound = isMatch || (found.isMatch && found.filter === filter);
  if (found.filter !== filter || found.isMatch !== isFound) setFound({ filter, isMatch: isFound });
  return isFound;
}

interface FieldProps {
  path: FieldPath;
  name: string;
  value: JsonValue;
  /** Whether something that holds the field was already found by the filter, so the field is shown whatever it says. */
  isRevealed: boolean;
  /** What is done to the field itself: moving it in its list, or taking it out. */
  actions?: ReactNode;
  startsOpen?: boolean;
}

interface GroupProps {
  name: string;
  meta?: string;
  actions?: ReactNode;
  startsOpen: boolean;
  children: ReactNode;
}

/** Fields under a heading that opens and closes them. A filter opens every heading it leaves. */
function Group({ name, meta, actions, startsOpen, children }: Readonly<GroupProps>) {
  const { filter } = useFormScope();
  const [isOpen, setIsOpen] = useState(startsOpen);
  const isShown = isOpen || filter !== "";
  return (
    <div className={styles.group}>
      <div className={styles.groupHeader}>
        <button type="button" className={styles.groupToggle} aria-expanded={isShown} onClick={() => setIsOpen(!isShown)}>
          {isShown ? <FiChevronDown aria-hidden /> : <FiChevronRight aria-hidden />}
          <span className={styles.groupName}>{name}</span>
          {meta && <span className={styles.groupMeta}>{meta}</span>}
        </button>
        {actions}
      </div>
      {isShown && <div className={styles.groupBody}>{children}</div>}
    </div>
  );
}

/** The choices of a field, with what it says now when that is not one of them. */
function withCurrent(choices: readonly Choice[], current: string): readonly Choice[] {
  return choices.some(choice => choice.id === current) ? choices : [{ id: current, label: current }, ...choices];
}

interface InputProps<Value> {
  id: string;
  label: string;
  value: Value;
  isDisabled: boolean;
  /** Whether the page cannot be drawn with what is written. */
  isRefused: boolean;
  onChange: (next: Value) => void;
}

/**
 * A number that is written. What is typed stays as it is typed, so the field
 * can be emptied and a sign or a point written before its digits; the setting
 * changes whenever what is there reads as a number, and is shown again once
 * the field is left.
 */
function NumberInput({ id, label, value, isDisabled, isRefused, onChange }: Readonly<InputProps<number>>) {
  const [typed, setTyped] = useState<string | null>(null);
  return (
    <input id={id} type="number" className={styles.input} aria-label={label} aria-invalid={isRefused} value={typed ?? String(value)} disabled={isDisabled}
      onBlur={() => setTyped(null)}
      onChange={(event) => {
        setTyped(event.target.value);
        if (!Number.isNaN(event.target.valueAsNumber)) onChange(event.target.valueAsNumber);
      }} />
  );
}

/**
 * A text that is written, on one line or on several when it is long. What it
 * is drawn as when it gets the focus is what it stays: another field in its
 * place would take the focus and the caret away in the middle of a word.
 */
function TextInput({ id, label, value, isDisabled, isRefused, onChange }: Readonly<InputProps<string>>) {
  const [wasLong, setWasLong] = useState<boolean | null>(null);
  // A field of one line would take away the ends of the lines a text has.
  const isLong = (wasLong ?? value.length > LONG_TEXT) || value.includes("\n");
  const field = { id, className: styles.input, "aria-label": label, "aria-invalid": isRefused, value, disabled: isDisabled, onFocus: () => setWasLong(isLong) };
  return isLong
    ? <textarea {...field} rows={3} onChange={event => onChange(event.target.value)} />
    : <input {...field} type="text" onChange={event => onChange(event.target.value)} />;
}

/** What the slider of a field moves: its number, or its one measure. Null for a value that is neither. */
const movedBySlider = (value: JsonValue): Measure | null => (typeof value === "number" ? { amount: value, unit: "" } : readMeasure(value));

function ScalarField({ path, name, value, actions }: Readonly<FieldProps>) {
  const { root, change, hints, texts, refused } = useFormScope();
  const id = useId();
  const label = fieldLabel(path) || texts.field;
  const isLocked = hints.locked(path);
  const isRefused = refused.some(place => fieldLabel(place) === label);
  const set = (next: JsonValue): void => change(withValueAt(root, path, next));
  const choices = hints.choices(path, root);
  const text = typeof value === "string" ? value : "";
  // A field that is written as well as chosen keeps its text, with what there is to choose beside it.
  const isWritten = choices !== null && typeof value === "string" && hints.written(path);
  const picker = { label, texts, value: text, onChoose: set, isDisabled: isLocked };

  let control: ReactNode;
  if (choices && !isWritten) {
    const current = plainText(value);
    control = (
      <ModalSelect label={label} closeLabel={texts.close} value={current} options={withCurrent(choices, current)} disabled={isLocked}
        onValueChange={chosen => set(typeof value === "number" ? Number(chosen) : chosen)} />
    );
  } else if (typeof value === "boolean") {
    control = <input id={id} type="checkbox" className={styles.checkbox} aria-label={label} checked={value} disabled={isLocked} onChange={event => set(event.target.checked)} />;
  } else if (typeof value === "number") {
    control = <NumberInput id={id} label={label} value={value} isDisabled={isLocked} isRefused={isRefused} onChange={set} />;
  } else {
    control = <TextInput id={id} label={label} value={text} isDisabled={isLocked} isRefused={isRefused} onChange={set} />;
  }

  const isText = typeof value === "string" && (!choices || isWritten);
  const color = isText ? styleColor(text) : null;
  const range = choices ? null : hints.range(path, value);
  const moved = range && movedBySlider(value);
  return (
    <div className={styles.field}>
      <label htmlFor={choices && !isWritten ? undefined : id} className={styles.fieldName}>{name}</label>
      <div className={moved ? `${styles.fieldControl} ${styles.ranged}` : styles.fieldControl}>
        {control}
        {isText && isWritten && choices && <ChoiceButton {...picker} choices={choices} />}
        {isText && hints.icon(path) && <IconButton {...picker} />}
        {color && <ColorInput {...picker} value={color.code} onChoose={code => set(color.withCode(code))} />}
        {range && moved && (
          // A measure in another unit has other limits, so its slider is another one.
          <RangeInput key={moved.unit} label={label} texts={texts} range={range} value={moved.amount} isDisabled={isLocked}
            onChange={amount => set(moved.unit ? `${amount}${moved.unit}` : amount)} />
        )}
      </div>
      {actions}
    </div>
  );
}

/** Takes out of an object something it may go without; what it was is offered again. */
function RemoveOption({ path }: Readonly<{ path: FieldPath }>) {
  const { root, change, texts } = useFormScope();
  return (
    <button type="button" className={styles.iconButton} aria-label={`${texts.removeOption}: ${fieldLabel(path)}`} title={texts.removeOption}
      onClick={() => change(withoutValueAt(root, path))}>
      <FiX aria-hidden />
    </button>
  );
}

interface EntriesProps {
  path: FieldPath;
  value: JsonObject;
  isRevealed: boolean;
  /** The keys of the object that are shown; every one when it is not told. */
  only?: readonly string[];
}

/** The fields of an object: what it has, each taken out when the object may go without it, and what it may be given besides. */
function Entries({ path, value, isRevealed, only }: Readonly<EntriesProps>) {
  const { root, change, hints, texts } = useFormScope();
  const options = hints.options(path, root);
  const isShown = (key: string): boolean => !only || only.includes(key);
  const absent = Object.keys(options).filter(name => isShown(name) && !Object.hasOwn(value, name));
  return (
    <>
      {Object.entries(value).filter(([key]) => isShown(key)).map(([key, item]) => {
        const fieldPath = [...path, key];
        return <Field key={key} path={fieldPath} name={key} value={item} isRevealed={isRevealed} actions={Object.hasOwn(options, key) ? <RemoveOption path={fieldPath} /> : undefined} />;
      })}
      {absent.length > 0 && (
        <div className={styles.additions}>
          <ModalSelect label={fieldLabel([...path, texts.addOption])} closeLabel={texts.close} value=""
            options={[{ id: "", label: texts.addOption }, ...absent.map(name => ({ id: name, label: name }))]}
            onValueChange={(name) => {
              if (name) change(withValueAt(root, [...path, name], options[name]));
            }} />
        </div>
      )}
    </>
  );
}

type MoveDirection = "up" | "down";
const MOVE_STEPS: Readonly<Record<MoveDirection, number>> = { up: -1, down: 1 };

interface ItemActionsProps {
  /** The item, as its buttons say it. */
  name: string;
  isFirst: boolean;
  isLast: boolean;
  onMove: (direction: MoveDirection) => void;
  onRemove: () => void;
  /** Puts the item under the one above it, in a list whose items go inside one another. */
  onNest?: () => void;
  /** Takes the item out of the item that holds it, to the list above. */
  onUnnest?: () => void;
}

/** What is done to an item of a list: moving it, putting it under another or taking it from under one, and taking it out. */
function ItemActions({ name, isFirst, isLast, onMove, onRemove, onNest, onUnnest }: Readonly<ItemActionsProps>) {
  const { texts } = useFormScope();
  const buttons = useRef<Partial<Record<MoveDirection, HTMLButtonElement | null>>>({});
  const named = (action: string): string => `${action}: ${name}`;
  /**
   * Moves the item and keeps the focus on it, so the same key moves it again;
   * where it can go no further, the focus waits on the way back. The page has
   * to be drawn before the focus is given, since moving an element takes it away.
   */
  const move = (direction: MoveDirection): void => {
    flushSync(() => onMove(direction));
    const back: MoveDirection = direction === "up" ? "down" : "up";
    const wanted = buttons.current[direction];
    (wanted?.disabled ? buttons.current[back] : wanted)?.focus();
  };
  const moveButton = (direction: MoveDirection, label: string, isDisabled: boolean, icon: ReactNode): ReactNode => (
    <button type="button" className={styles.iconButton} aria-label={named(label)} title={label} disabled={isDisabled} onClick={() => move(direction)}
      ref={(element) => {
        buttons.current[direction] = element;
      }}>
      {icon}
    </button>
  );
  return (
    <span className={styles.itemActions}>
      {moveButton("up", texts.moveUp, isFirst, <FiArrowUp aria-hidden />)}
      {moveButton("down", texts.moveDown, isLast, <FiArrowDown aria-hidden />)}
      {onNest && (
        <button type="button" className={styles.iconButton} aria-label={named(texts.nest)} title={texts.nest} disabled={isFirst} onClick={onNest}>
          <FiCornerDownRight aria-hidden />
        </button>
      )}
      {onUnnest && (
        <button type="button" className={styles.iconButton} aria-label={named(texts.unnest)} title={texts.unnest} onClick={onUnnest}>
          <FiCornerLeftUp aria-hidden />
        </button>
      )}
      <button type="button" className={styles.iconButton} aria-label={named(texts.removeItem)} title={texts.removeItem} onClick={onRemove}>
        <FiTrash2 aria-hidden />
      </button>
    </span>
  );
}

/** The names the items of a list are drawn under, and the one that was just added, which opens for its fields to be filled in. */
interface ItemNames {
  keys: readonly number[];
  added?: number;
}

function ListField({ path, name, value, isRevealed, actions }: Readonly<FieldProps & { value: JsonValue[] }>) {
  const { root, change, hints, texts, language } = useFormScope();
  const [names, setNames] = useState<ItemNames>({ keys: [] });
  // Each item keeps its name while it is moved, so what is open and what has the focus go with it. A list changed elsewhere is named anew.
  const { keys, added }: ItemNames = names.keys.length === value.length ? names : { keys: value.map((_, position) => position) };
  const listName = fieldLabel(path);
  const add = (): void => {
    const key = Math.max(-1, ...keys) + 1;
    setNames({ keys: [...keys, key], added: key });
    change(withNewItem(root, path, hints.template(path, root)));
  };
  const move = (from: number, direction: MoveDirection): void => {
    const to = from + MOVE_STEPS[direction];
    const moved = [...keys];
    moved.splice(to, 0, ...moved.splice(from, 1));
    setNames({ keys: moved });
    change(withMovedItem(root, path, { from, to }));
  };
  /** Changes the form in a way that takes an item out of this list, for good or to another list; the other items keep their names. */
  const leave = (position: number, next: JsonValue): void => {
    setNames({ keys: keys.filter((_, index) => index !== position) });
    change(next);
  };
  // The items of some lists go inside one another: each can go under the one above it, and out of the one that holds it.
  const nestKey = hints.nesting(path);
  const isHeld = nestKey !== null && path.at(-1) === nestKey && typeof path.at(-2) === "number";
  const items = value.map((item, position) => {
    const itemName = labelOf(item, language) || fill(texts.item, { position: position + 1 });
    const isAdded = keys[position] === added;
    return (
      // What was just added is shown whatever the filter asks for: it is there to be written.
      <Field key={keys[position]} path={[...path, position]} name={itemName} value={item} isRevealed={isRevealed || isAdded} startsOpen={isAdded}
        actions={(
          <ItemActions name={fieldLabel([...path, itemName])} isFirst={position === 0} isLast={position === value.length - 1}
            onMove={direction => move(position, direction)} onRemove={() => leave(position, withoutValueAt(root, [...path, position]))}
            onNest={nestKey === null ? undefined : () => leave(position, withNestedItem(root, path, position, nestKey))}
            onUnnest={isHeld ? () => leave(position, withUnnestedItem(root, path, position)) : undefined} />
        )} />
    );
  });
  const addButton = (
    <button type="button" className={styles.addItem} aria-label={`${texts.addItem}: ${listName}`} onClick={add}>
      <FiPlus aria-hidden />{texts.addItem}
    </button>
  );
  if (path.length === 0) return <>{items}{addButton}</>;
  return <Group name={name} meta={`[${value.length}]`} actions={actions} startsOpen>{items}{addButton}</Group>;
}

function Field(props: Readonly<FieldProps>) {
  const { filter } = useFormScope();
  const { path, name, value, actions, startsOpen } = props;
  const isRevealed = useFound(filter, props.isRevealed || (filter !== "" && name.toLowerCase().includes(filter)));
  const isShown = useFound(filter, isRevealed || isFoundBy(filter, name, value));
  if (!isShown) return null;
  if (Array.isArray(value)) return <ListField {...props} value={value} isRevealed={isRevealed} />;
  if (!isJsonObject(value)) return <ScalarField {...props} />;
  if (path.length === 0) return <Entries path={path} value={value} isRevealed={isRevealed} />;
  return (
    <Group name={name} actions={actions} startsOpen={startsOpen ?? Object.keys(value).length <= OPEN_KEY_LIMIT}>
      <Entries path={path} value={value} isRevealed={isRevealed} />
    </Group>
  );
}

export interface JsonFormProps {
  value: JsonValue;
  onChange: (value: JsonValue) => void;
  hints: FormHints;
  texts: StudioTexts;
  /** The language of the user, for the names of the items of a list. */
  language: string;
  /** What the fields are filtered by. */
  filter: string;
  /** The keys of the value the form is of, for a value that is edited in parts. A filter looks through all of it. */
  keys?: readonly string[];
  /** The fields that say something the page cannot be drawn with. */
  refused?: readonly FieldPath[];
}

const NONE_REFUSED: readonly FieldPath[] = [];

/** Some of the keys of a value. One group alone is shown with no heading over it, for it is all there is. */
function SomeKeys({ value, keys }: Readonly<{ value: JsonObject; keys: readonly string[] }>) {
  const [key] = keys;
  const group = keys.length === 1 ? value[key] : undefined;
  if (isJsonObject(group)) return <Entries path={[key]} value={group} isRevealed={false} />;
  return <Entries path={ROOT} value={value} isRevealed={false} only={keys} />;
}

/**
 * A form for any value that JSON writes: a field for each text, number and
 * switch, a group for each object and a list, whose items are added, moved and
 * taken out, for each array.
 */
export function JsonForm({ value, onChange, hints, texts, language, filter, keys, refused = NONE_REFUSED }: Readonly<JsonFormProps>) {
  const asked = filter.trim().toLowerCase();
  const isFound = useFound(asked, isFoundBy(asked, "", value));
  const scope = useMemo<FormScope>(() => ({ root: value, change: onChange, hints, texts, language, filter: asked, refused }), [value, onChange, hints, texts, language, asked, refused]);
  const fields = keys && asked === "" && isJsonObject(value) ? <SomeKeys value={value} keys={keys} /> : <Field path={ROOT} name="" value={value} isRevealed={false} />;
  return (
    <FormScopeContext.Provider value={scope}>
      <div className={styles.form}>
        {isFound ? fields : <p className={styles.hint}>{texts.noField}</p>}
      </div>
    </FormScopeContext.Provider>
  );
}
