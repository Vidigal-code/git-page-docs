"use client";

import { useRef, type KeyboardEvent, type ReactNode } from "react";

/** The keys that go from a tab to the one beside it, and how far each one goes. */
const TAB_STEPS: Readonly<Record<string, number>> = { ArrowRight: 1, ArrowLeft: -1 };

export interface TabItem<Id extends string> {
  id: Id;
  label: string;
  icon?: ReactNode;
  /** The keys that open the tab from anywhere in the page, as assistive technology is told. */
  keys?: string;
}

interface TabListProps<Id extends string> {
  /** What the tabs choose between, as assistive technology is told. */
  label: string;
  tabs: readonly TabItem<Id>[];
  selected: Id;
  onSelect: (id: Id) => void;
  className: string;
  tabClassName: string;
}

/** Tabs that one click chooses between. The arrows go from one to the next, and only the chosen one is a stop of the Tab key. */
export function TabList<Id extends string>({ label, tabs, selected, onSelect, className, tabClassName }: Readonly<TabListProps<Id>>) {
  const buttons = useRef(new Map<Id, HTMLButtonElement>());
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    const step = TAB_STEPS[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const position = tabs.findIndex(tab => tab.id === selected);
    const next = tabs[(position + step + tabs.length) % tabs.length];
    onSelect(next.id);
    buttons.current.get(next.id)?.focus();
  };
  return (
    <div className={className} role="tablist" aria-label={label}>
      {tabs.map(tab => (
        <button key={tab.id} type="button" role="tab" className={tabClassName} aria-label={tab.label} title={tab.label} aria-selected={tab.id === selected}
          tabIndex={tab.id === selected ? 0 : -1} aria-keyshortcuts={tab.keys} onClick={() => onSelect(tab.id)} onKeyDown={onKeyDown}
          ref={(element) => {
            if (element) buttons.current.set(tab.id, element);
            else buttons.current.delete(tab.id);
          }}>
          {tab.icon}<span>{tab.label}</span>
        </button>
      ))}
    </div>
  );
}
