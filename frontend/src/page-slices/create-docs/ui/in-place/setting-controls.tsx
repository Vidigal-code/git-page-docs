"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { FiAlignCenter } from "@react-icons/all-files/fi/FiAlignCenter";
import { FiAlignLeft } from "@react-icons/all-files/fi/FiAlignLeft";
import { FiAlignRight } from "@react-icons/all-files/fi/FiAlignRight";
import { ModalSelect } from "@/shared/ui/modal-select";
import { fill, type StudioTexts } from "../../content";
import type { GuideTag } from "../../model/in-place/page-guide";
import type { PageSetting } from "../../model/in-place/page-settings";
import { NUMBER_LIMITS, iconSizeRange } from "../../model/layout-guard";
import { plainText, type JsonValue } from "../../model/project";
import { IconButton, RangeInput } from "../field-pickers";
import studio from "../studio.module.css";
import styles from "./in-place.module.css";

const SIDES = ["left", "center", "right"] as const;
export type Side = (typeof SIDES)[number];

/** A page with what stands at one of its sides, or above it. */
function PlaceIcon({ side }: Readonly<{ side: Side }>) {
  const line = { left: "M9 3v18", center: "M3 9h18", right: "M15 3v18" }[side];
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d={line} />
    </svg>
  );
}

const TEXT_ICONS: Readonly<Record<Side, ReactNode>> = { left: <FiAlignLeft aria-hidden />, center: <FiAlignCenter aria-hidden />, right: <FiAlignRight aria-hidden /> };

interface AlignButtonsProps {
  /** What is aligned. */
  label: string;
  texts: StudioTexts;
  value: JsonValue | undefined;
  /** Whether it is the place of something beside the text, and not where the text stands. */
  isPlace?: boolean;
  isDisabled?: boolean;
  onChoose: (side: Side) => void;
}

/** The three sides something stands at, each a button. */
export function AlignButtons({ label, texts, value, isPlace = false, isDisabled = false, onChoose }: Readonly<AlignButtonsProps>) {
  return (
    <fieldset className={styles.barGroup} aria-label={label} disabled={isDisabled}>
      {SIDES.map((side) => {
        // What stands beside a text and is at neither of its sides is above it.
        const name = `${label}: ${texts.inPlace.choices[isPlace && side === "center" ? "above" : side]}`;
        return (
          <button key={side} type="button" className={styles.barButton} aria-label={name} title={name} aria-pressed={value === side} onClick={() => onChoose(side)}>
            {isPlace ? <PlaceIcon side={side} /> : TEXT_ICONS[side]}
          </button>
        );
      })}
    </fieldset>
  );
}

interface TagChipsProps {
  tags: readonly GuideTag[];
  texts: StudioTexts;
  onToggle: (tag: string, isTaken: boolean) => void;
}

/** The tags a guide takes its entries from, each turned on and off, with how many of it the text has. */
export function TagChips({ tags, texts, onToggle }: Readonly<TagChipsProps>) {
  return (
    <fieldset className={styles.chips} aria-label={texts.inPlace.settings.headings}>
      {tags.map(({ tag, count, isTaken }) => {
        const name = fill(texts.inPlace.tagCount, { tag, count });
        return (
          <button key={tag} type="button" className={styles.chip} aria-label={name} title={name} aria-pressed={isTaken} data-none={count === 0 || undefined} onClick={() => onToggle(tag, !isTaken)}>
            {tag}<sup aria-hidden>{count}</sup>
          </button>
        );
      })}
    </fieldset>
  );
}

interface LiveInputProps {
  label: string;
  value: string;
  className?: string;
  placeholder?: string;
  /** Draws the page with what is written so far; null draws it as it was. */
  onDraft?: (value: string | null) => void;
  onWrite: (value: string) => void;
}

/** A field whose page follows it while it is written, and which is one change once it is left. */
export function LiveInput({ label, value, className = studio.input, placeholder, onDraft, onWrite }: Readonly<LiveInputProps>) {
  const [text, setText] = useState(value);
  const isWriting = useRef(false);
  useEffect(() => {
    if (!isWriting.current) setText(value);
  }, [value]);
  /** Leaves the field, with what was written or as it was. */
  const settle = (written: string): void => {
    if (!isWriting.current) return;
    isWriting.current = false;
    setText(written);
    if (written === value) onDraft?.(null);
    else onWrite(written);
  };
  return (
    <input type="text" className={className} aria-label={label} title={label} placeholder={placeholder ?? label} value={text} spellCheck={false}
      onChange={(event) => {
        isWriting.current = true;
        setText(event.target.value);
        onDraft?.(event.target.value);
      }}
      onBlur={event => settle(event.target.value)}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && (event.key !== "Escape" || !isWriting.current)) return;
        // Escape leaves the field as it was before; pressed again, it closes what the field is in.
        event.preventDefault();
        event.stopPropagation();
        settle(event.key === "Enter" ? event.currentTarget.value : value);
      }} />
  );
}

interface LiveRangeProps {
  label: string;
  texts: StudioTexts;
  range: Readonly<{ min: number; max: number; step: number }>;
  amount: number;
  /** What is written after the number. */
  unit?: string;
  /** What is written in the place of the number until it is moved, for one that nobody said. */
  unsaid?: string;
  onDraft: (amount: number) => void;
  onWrite: (amount: number) => void;
}

/** A number that is moved: the page follows it, and it is one change once it is let go. */
function LiveRange({ label, texts, range, amount, unit = "", unsaid, onDraft, onWrite }: Readonly<LiveRangeProps>) {
  const [moved, setMoved] = useState<number | null>(null);
  const settle = (): void => {
    if (moved !== null) onWrite(moved);
    setMoved(null);
  };
  const shown = moved ?? amount;
  return (
    <span className={styles.rangeRow}>
      <RangeInput label={label} texts={texts} range={range} value={shown} isDisabled={false} onLeave={settle}
        onChange={(next) => {
          setMoved(next);
          onDraft(next);
        }} />
      <output className={styles.rangeValue}>{moved === null && unsaid !== undefined ? unsaid : `${shown}${unit}`}</output>
    </span>
  );
}

/** The page tells nobody when it draws something at another place or size: what it draws is read again each time it is shown here. */
const neverTold = (): (() => void) => () => undefined;
const notMeasured = (): undefined => undefined;

/** A number the page may be left to draw its own way: it is moved from where the page draws it then. */
function AutomaticRange({ measure, amount, onReset, ...range }: Readonly<Omit<LiveRangeProps, "amount" | "unsaid"> & { amount: number | undefined; measure: () => number | undefined; onReset: () => void }>) {
  const drawnAt = useSyncExternalStore(neverTold, measure, notMeasured);
  const { label, texts } = range;
  const automatic = texts.inPlace.choices.auto;
  return (
    <>
      <LiveRange {...range} amount={amount ?? drawnAt ?? range.range.min} unsaid={amount === undefined ? automatic : undefined} />
      {amount !== undefined && <button type="button" className={studio.button} aria-label={`${label}: ${automatic}`} onClick={onReset}>{automatic}</button>}
    </>
  );
}

export interface SettingControlProps {
  setting: PageSetting;
  texts: StudioTexts;
  /** Changes the setting, as one step that can be undone; null leaves the page to draw it its own way. */
  onSet: (value: JsonValue) => void;
  /** Draws the page with a value that is still being chosen; null draws it as it was. */
  onDraft: (value: JsonValue | null) => void;
  /** What the page draws it at now, for a number that nobody says. */
  measure?: () => number | undefined;
}

const hasLimits = (id: string): id is keyof typeof NUMBER_LIMITS => Object.hasOwn(NUMBER_LIMITS, id);

/** What a setting is changed with, by its kind. */
function SettingControl({ setting, texts, onSet, onDraft, measure = notMeasured, labelId }: Readonly<SettingControlProps & { labelId: string }>): ReactNode {
  const { id, kind, value, isAutomatic = false, choices = [] } = setting;
  const label = texts.inPlace.settings[id];
  if (kind === "switch") {
    return <input type="checkbox" role="switch" className={studio.switch} aria-labelledby={labelId} checked={value === true} onChange={event => onSet(event.target.checked)} />;
  }
  if (kind === "align") return <AlignButtons label={label} texts={texts} value={value} isPlace={id === "position"} onChoose={onSet} />;
  if (kind === "icon") return <IconButton label={label} texts={texts} value={plainText(value)} isDisabled={false} onChoose={onSet} />;
  if (kind === "choice") {
    return (
      <ModalSelect label={label} closeLabel={texts.close} value={plainText(value)} onValueChange={onSet}
        options={choices.map(choice => ({ id: choice, label: texts.inPlace.choices[choice] ?? choice }))} />
    );
  }
  if (kind === "size") {
    const { range, unit, amount } = iconSizeRange(value);
    return <LiveRange label={label} texts={texts} range={range} amount={amount} unit={unit} onDraft={next => onDraft(`${next}${unit}`)} onWrite={next => onSet(`${next}${unit}`)} />;
  }
  if (kind === "number" && hasLimits(id)) {
    const moved = { label, texts, range: NUMBER_LIMITS[id], onDraft, onWrite: onSet };
    const amount = typeof value === "number" ? value : undefined;
    if (isAutomatic) return <AutomaticRange {...moved} amount={amount} measure={measure} onReset={() => onSet(null)} />;
    return <LiveRange {...moved} amount={amount ?? moved.range.min} />;
  }
  return <LiveInput label={label} value={plainText(value)} onDraft={onDraft} onWrite={onSet} />;
}

/** The kinds whose control takes a row of its own, under the name of the setting. */
const WIDE_KINDS: ReadonlySet<PageSetting["kind"]> = new Set<PageSetting["kind"]>(["text", "address", "size", "number"]);

interface PanelRowProps {
  label: string;
  labelId?: string;
  /** Whether what it is changed with takes a row of its own, under the name. */
  isWide?: boolean;
  children: ReactNode;
}

/** Something a panel changes, with its name. */
export function PanelRow({ label, labelId, isWide = false, children }: Readonly<PanelRowProps>) {
  return <li className={styles.row} data-wide={isWide || undefined}><span id={labelId} className={styles.rowName}>{label}</span>{children}</li>;
}

/** A setting of a part, with its name. */
export function SettingRow(props: Readonly<SettingControlProps>) {
  const labelId = useId();
  const { setting, texts } = props;
  return <PanelRow label={texts.inPlace.settings[setting.id]} labelId={labelId} isWide={WIDE_KINDS.has(setting.kind)}><SettingControl {...props} labelId={labelId} /></PanelRow>;
}

interface SwitchRowProps {
  label: string;
  isOn: boolean;
  isDisabled?: boolean;
  onChange: (isOn: boolean) => void;
}

/** Something that is turned on and off, with its name. */
export function SwitchRow({ label, isOn, isDisabled = false, onChange }: Readonly<SwitchRowProps>) {
  return (
    <li>
      <label className={styles.row}>
        <span className={styles.rowName}>{label}</span>
        <input type="checkbox" role="switch" className={studio.switch} checked={isOn} disabled={isDisabled} onChange={event => onChange(event.target.checked)} />
      </label>
    </li>
  );
}

interface ReachButtonsProps {
  texts: StudioTexts;
  isEveryPage: boolean;
  onChange: (isEveryPage: boolean) => void;
}

/** For which pages something is changed: the one being read, or all of them. */
export function ReachButtons({ texts, isEveryPage, onChange }: Readonly<ReachButtonsProps>) {
  return (
    <fieldset className={styles.reach} aria-label={texts.inPlace.reach}>
      {[false, true].map(isOfAll => (
        <button key={String(isOfAll)} type="button" className={styles.reachButton} aria-pressed={isEveryPage === isOfAll} onClick={() => onChange(isOfAll)}>
          {isOfAll ? texts.inPlace.everyPage : texts.inPlace.thisPage}
        </button>
      ))}
    </fieldset>
  );
}
