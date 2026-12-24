"use client";

import { useEffect, useMemo, useState } from "react";
import type { StudioTexts } from "../../content";
import { isKept, type ShownContainer } from "../../model/in-place/container-options";
import { pageSettingsReader, visibleParts, type PagePartRef, type PageSetting, type SettingReach } from "../../model/in-place/page-settings";
import type { Project } from "../../model/project";
import { pagePartTitle, type PartNames } from "../part-title";
import { LivePanel } from "./live-panel";
import { ReachButtons, SwitchRow } from "./setting-controls";
import styles from "./in-place.module.css";

interface VisibilityPanelProps {
  /** The container, where its page shows it. */
  shown: ShownContainer;
  files: Project;
  names: PartNames;
  onShow: (ref: PagePartRef, isShown: boolean, reach: SettingReach) => void;
  /** Has to be the same function between renders. */
  onClose: () => void;
}

interface ShownPart {
  ref: PagePartRef;
  setting: PageSetting;
}

const isOfSite = ({ setting }: ShownPart): boolean => setting.reaches.length === 1 && setting.reaches[0] === "site";
const isOfBoth = ({ setting }: ShownPart): boolean => setting.reaches.length > 1;

function PartSwitches({ parts, names, onShow, reach }: Readonly<{ parts: readonly ShownPart[]; reach: SettingReach } & Pick<VisibilityPanelProps, "names" | "onShow">>) {
  return (
    <ul className={styles.rows}>
      {parts.map(({ ref, setting }) => (
        <SwitchRow key={`${ref.part}:${ref.name ?? ""}`} label={pagePartTitle(ref, names)} isOn={setting.value === true}
          onChange={isShown => onShow(ref, isShown, setting.reaches.includes(reach) ? reach : setting.reaches[0])} />
      ))}
    </ul>
  );
}

/** Everything a page shows around a container, each turned on and off: also what is hidden, which the page has no place to press. */
export function VisibilityPanel({ shown, files, names, onShow, onClose }: Readonly<VisibilityPanelProps>) {
  const [isEveryPage, setIsEveryPage] = useState(false);
  const { texts, language }: { texts: StudioTexts; language: string } = names;
  const words = texts.inPlace;
  const reach: SettingReach = isEveryPage ? "site" : "page";
  // What was undone may have taken the container out while the panel is open.
  const isThere = useMemo(() => isKept(files, shown), [files, shown]);
  const parts = useMemo(() => {
    if (!isThere) return [];
    const settingsOf = pageSettingsReader(files, language);
    return visibleParts(shown).flatMap((ref): ShownPart[] => {
      const setting = settingsOf(ref).find(({ id }) => id === "visible");
      return setting ? [{ ref, setting }] : [];
    });
  }, [files, isThere, language, shown]);
  useEffect(() => {
    if (!isThere) onClose();
  }, [isThere, onClose]);
  if (!isThere) return null;
  const [own, shared] = [parts.filter(part => !isOfSite(part)), parts.filter(isOfSite)];
  return (
    <LivePanel title={words.visibility} hint={words.visibilityHint} texts={texts} takesFocus onClose={onClose}>
      {own.some(isOfBoth) && <ReachButtons texts={texts} isEveryPage={isEveryPage} onChange={setIsEveryPage} />}
      <PartSwitches parts={own} names={names} onShow={onShow} reach={reach} />
      <h3 className={styles.rowsTitle}>{words.onlyEveryPage}</h3>
      <PartSwitches parts={shared} names={names} onShow={onShow} reach="site" />
    </LivePanel>
  );
}
