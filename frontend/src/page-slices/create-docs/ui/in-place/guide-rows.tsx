"use client";

import { useMemo } from "react";
import type { ShownContainer } from "../../model/in-place/container-options";
import { guideEntries, guideTags, type GuideEntry, type GuideTag } from "../../model/in-place/page-guide";
import type { Project } from "../../model/project";
import type { PartNames } from "../part-title";
import { PanelRow, SwitchRow, TagChips } from "./setting-controls";
import styles from "./in-place.module.css";

interface GuideRowsProps {
  files: Project;
  /** The text the guide is of. */
  text: ShownContainer;
  names: PartNames;
}

/** The tags the guide of a text takes its entries from. */
export function GuideTags({ files, text, names, onToggle }: Readonly<GuideRowsProps & { onToggle: (tag: Pick<GuideTag, "tag" | "isTaken">) => void }>) {
  const { texts, language } = names;
  const tags = useMemo(() => guideTags(files, text, language), [files, language, text]);
  return <TagChips tags={tags} texts={texts} onToggle={(tag, isTaken) => onToggle({ tag, isTaken })} />;
}

/** The entries of the guide of a text, each kept or left out. */
export function GuideEntries({ files, text, names, onToggle }: Readonly<GuideRowsProps & { onToggle: (entry: Pick<GuideEntry, "id" | "isKept">) => void }>) {
  const { texts, language } = names;
  const words = texts.inPlace;
  const entries = useMemo(() => guideEntries(files, text, language), [files, language, text]);
  const isLast = entries.filter(entry => entry.isKept).length === 1;
  return (
    <PanelRow label={words.settings.entries} isWide>
      {entries.length === 0 && <p className={styles.note}>{words.noEntries}</p>}
      <ul className={styles.entries}>
        {entries.map(entry => (
          <SwitchRow key={entry.id} label={`H${entry.level} · ${entry.text}`} isOn={entry.isKept} isDisabled={entry.isKept && isLast} onChange={isKept => onToggle({ id: entry.id, isKept })} />
        ))}
      </ul>
    </PanelRow>
  );
}
