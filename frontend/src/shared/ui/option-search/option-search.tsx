"use client";

import { useMemo, useState } from "react";
import { FiSearch } from "@react-icons/all-files/fi/FiSearch";
import { filterOptions } from "@/shared/lib/filter-options";
import styles from "./option-search.module.css";

/** The words a list of choices is searched with. */
export interface OptionSearchLabels {
  /** What the field is for: its name, and what it shows while it is empty. */
  search: string;
  /** What is said when no choice has what was typed. */
  empty: string;
}

/** A list of one choice has nothing to search. */
const SEARCHABLE_FROM = 2;

export interface OptionSearch<Option> {
  /** The words of the search; nothing when the list is not searched. */
  labels: OptionSearchLabels | undefined;
  query: string;
  setQuery: (query: string) => void;
  /** The choices that have what was typed. */
  found: ReadonlyArray<Option>;
}

/**
 * The search of a list of choices: what was typed and the choices it leaves.
 * It starts empty whenever what holds it is shown again.
 */
export function useOptionSearch<Option extends { label: string }>(options: ReadonlyArray<Option>, labels: OptionSearchLabels | undefined): OptionSearch<Option> {
  const [query, setQuery] = useState("");
  const isSearched = labels !== undefined && options.length >= SEARCHABLE_FROM;
  const found = useMemo(() => (isSearched ? filterOptions(options, query) : options), [isSearched, options, query]);
  return { labels: isSearched ? labels : undefined, query, setQuery, found };
}

interface OptionSearchFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Enter in the field, which takes the first choice found. */
  onSubmit: () => void;
}

/** The field a list of choices is searched in. */
export function OptionSearchField({ label, value, onChange, onSubmit }: Readonly<OptionSearchFieldProps>) {
  return (
    <div className={styles.field}>
      <FiSearch className={styles.icon} aria-hidden />
      <input type="search" className={styles.input} value={value} placeholder={label} aria-label={label} autoComplete="off" spellCheck={false} enterKeyHint="search"
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          event.preventDefault();
          onSubmit();
        }} />
    </div>
  );
}

/** What a list says when no choice has what was typed. */
export function OptionSearchEmpty({ text }: Readonly<{ text: string }>) {
  return <output className={styles.empty}>{text}</output>;
}
