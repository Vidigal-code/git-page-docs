"use client";

import { useRef, useState } from "react";
import { MAX_LAYERS } from "@/entities/docs";
import { SMALL_SCREEN_MEDIA_QUERY } from "@/shared/config/constants";
import { useMediaQuery } from "@/shared/lib/use-media-query";
import { ModalSelect } from "@/shared/ui/modal-select";
import { TabList } from "@/shared/ui/tab-list";
import { fill, type StudioTexts } from "../content";
import { isOneOf, type JsonValue } from "../model/project";
import { THEME_SECTIONS, type ThemeSectionId } from "../model/theme-hints";
import { ENTRANCES, MOTION_KINDS, canAddMotion, entranceOf, withEntrance, withMotion } from "../model/theme-motion";
import { paletteFollower } from "../model/theme-palette";
import { JsonForm, type JsonFormProps } from "./json-form";
import styles from "./studio.module.css";

const SECTION_IDS = THEME_SECTIONS.map(section => section.id);
const isSection = (value: string): value is ThemeSectionId => isOneOf(SECTION_IDS, value);

/** Changes a theme so that what it draws with its palette goes with it. A theme that was changed elsewhere, as its JSON is when it is written by hand, is followed from how it was left. */
function usePaletteFollower(value: JsonValue, onChange: (value: JsonValue) => void): (next: JsonValue) => void {
  const last = useRef<{ value: JsonValue; follow: (next: JsonValue) => JsonValue } | null>(null);
  return (next) => {
    const { follow } = last.current?.value === value ? last.current : { follow: paletteFollower(value) };
    const settled = follow(next);
    last.current = { value: settled, follow };
    onChange(settled);
  };
}

interface MotionToolsProps {
  theme: JsonValue;
  texts: StudioTexts;
  onChange: (theme: JsonValue) => void;
}

/** What gives a theme motion in one press: something that moves in its background, and how its containers enter. */
function MotionTools({ theme, texts, onChange }: Readonly<MotionToolsProps>) {
  const entrance = entranceOf(theme);
  const hasRoom = canAddMotion(theme);
  return (
    <div className={styles.controlList}>
      <h4 className={styles.controlListTitle}>{texts.addMotion}</h4>
      <p className={styles.hint}>{hasRoom ? texts.motionHint : fill(texts.motionLimit, { count: MAX_LAYERS })}</p>
      <div className={styles.choiceButtons}>
        {MOTION_KINDS.map(kind => (
          <button key={kind} type="button" className={styles.choiceButton} aria-label={`${texts.addMotion}: ${texts.motions[kind]}`} disabled={!hasRoom} onClick={() => onChange(withMotion(theme, kind))}>
            {texts.motions[kind]}
          </button>
        ))}
      </div>
      <h4 className={styles.controlListTitle}>{texts.entrance}</h4>
      <fieldset className={styles.choiceButtons} aria-label={texts.entrance}>
        {ENTRANCES.map(kind => (
          <button key={kind} type="button" className={styles.choiceButton} aria-pressed={kind === entrance} onClick={() => onChange(withEntrance(theme, kind))}>{texts.entrances[kind]}</button>
        ))}
      </fieldset>
    </div>
  );
}

/**
 * The form of a theme, in parts that are a press away: its colors, its texts,
 * its components, its motion and what it is called. What is drawn with a
 * color of the palette goes with it when that color is changed.
 */
export function ThemeForm({ value, onChange, ...form }: Readonly<JsonFormProps>) {
  const { texts, filter } = form;
  const isSmallScreen = useMediaQuery(SMALL_SCREEN_MEDIA_QUERY);
  const [sectionId, setSectionId] = useState<ThemeSectionId>("colors");
  const change = usePaletteFollower(value, onChange);
  const section = THEME_SECTIONS.find(candidate => candidate.id === sectionId) ?? THEME_SECTIONS[0];
  if (filter.trim() !== "") return <JsonForm {...form} value={value} onChange={change} />;
  const sections = THEME_SECTIONS.map(({ id }) => ({ id, label: texts.themeSectionNames[id] }));
  return (
    <>
      <div className={styles.formSections}>
        {isSmallScreen ? (
          <ModalSelect label={texts.themeSections} closeLabel={texts.close} value={sectionId} options={sections}
            onValueChange={(chosen) => {
              if (isSection(chosen)) setSectionId(chosen);
            }} />
        ) : (
          <TabList label={texts.themeSections} tabs={sections} selected={sectionId} onSelect={setSectionId} className={styles.sectionTabs} tabClassName={styles.sheetTab} />
        )}
      </div>
      {sectionId === "motion" && <MotionTools theme={value} texts={texts} onChange={change} />}
      {sectionId === "components" && <p className={`${styles.hint} ${styles.sectionHint}`}>{texts.modernHint}</p>}
      <JsonForm key={sectionId} {...form} value={value} keys={section.keys} onChange={change} />
    </>
  );
}
