"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { FiEyeOff } from "@react-icons/all-files/fi/FiEyeOff";
import { FiGlobe } from "@react-icons/all-files/fi/FiGlobe";
import { FiSliders } from "@react-icons/all-files/fi/FiSliders";
import type { ContainerMode } from "@/entities/docs";
import { SMALL_SCREEN_MEDIA_QUERY } from "@/shared/config/constants";
import { useMediaQuery } from "@/shared/lib/use-media-query";
import { fill } from "../../content";
import { withGuideEntry, withGuideTag } from "../../model/in-place/page-guide";
import { pageSettingsReader, withPageSetting, type PagePart, type PagePartRef, type PageSetting, type SettingReach } from "../../model/in-place/page-settings";
import { plainText, type JsonValue, type Project } from "../../model/project";
import { IconButton } from "../field-pickers";
import type { PartNames } from "../part-title";
import { GuideEntries, GuideTags } from "./guide-rows";
import { InPlaceBar, type BarAction, type BarSubject } from "./in-place-bar";
import { LivePanel } from "./live-panel";
import { frameHeight } from "./pressed-part";
import { AlignButtons, LiveInput, PanelRow, ReachButtons, SettingRow } from "./setting-controls";
import type { PageChanges } from "./use-page-changes";
import styles from "./in-place.module.css";

interface PartBarProps {
  subject: BarSubject;
  /** What is changed. */
  part: PagePartRef;
  /** The style the page draws its containers with. */
  style: ContainerMode;
  /** The documentation as it is kept, which the settings are read from. */
  files: Project;
  names: PartNames;
  changes: PageChanges;
  /** What is done to the part besides setting it, in the order it is offered. */
  actions: readonly BarAction[];
  /** More of what its panel changes, before its settings. */
  rows?: ReactNode;
  /** Whether its panel is open from the start: what was just made has everything of it to be told. */
  startsOpen: boolean;
  /** Opens the editor with everything that is set of the part, also what no panel has. */
  onAllOptions: () => void;
  onHidden: () => void;
  onLeave: () => void;
  onClose: () => void;
}

/** The action that shows what is set of a part, whatever shows it. */
const OPTIONS = "options";
/** How many icons a bar has room for; a part with more of them has them in its panel. */
const BAR_ICONS = 2;
/** The parts whose text or address is written in their bar: a press on them does something else than write. */
const FIELD_PARTS: ReadonlySet<PagePart> = new Set<PagePart>(["buttons", "brand", "container"]);
const FIELD_KINDS: ReadonlySet<PageSetting["kind"]> = new Set<PageSetting["kind"]>(["text", "address"]);

const isOfEvery = ({ reaches }: PageSetting): boolean => reaches.includes("site");
/** Whether it can be set for the page that is read alone, or else only for all of them. */
const isOfPage = ({ reaches }: PageSetting): boolean => reaches.includes("page");

/**
 * The bar of something a page draws around what it shows. It has what is set
 * most, each drawn at the press; the panel it opens has every setting of the
 * part, with its name.
 */
export function PartBar({ subject, part, style, files, names, changes, actions, rows, startsOpen, onAllOptions, onHidden, onLeave, onClose }: Readonly<PartBarProps>) {
  const { texts, language } = names;
  const words = texts.inPlace;
  const { container, owner, block } = part;
  const isSmallScreen = useMediaQuery(SMALL_SCREEN_MEDIA_QUERY);
  const [isOpen, setIsOpen] = useState(startsOpen);
  const [closePanel] = useState(() => () => setIsOpen(false));
  const [isEveryPage, setIsEveryPage] = useState(false);
  const reach: SettingReach = isEveryPage ? "site" : "page";
  const all = useMemo(() => pageSettingsReader(files, language, style)(part), [files, language, part, style]);
  // What is of one page alone is not offered for all of them.
  const settings = isEveryPage ? all.filter(isOfEvery) : all;
  const withSetting = (setting: PageSetting, value: JsonValue) => (present: Project): Project => withPageSetting(present, part, { id: setting.id, language, value, reach });
  const { keep, draft: drawDraft } = changes;
  const set = (setting: PageSetting) => (value: JsonValue): void => {
    // What this page has already is no change for it, and the page goes back to it; the others may have another.
    if (isEveryPage || value !== setting.value) keep(withSetting(setting, value));
    else drawDraft(null);
  };
  const draft = (setting: PageSetting) => (value: JsonValue | null): void => drawDraft(value === null ? null : withSetting(setting, value));
  // A bar may be gone before what is written in it is kept, as when what it is of is.
  useEffect(() => () => drawDraft(null), [drawDraft]);

  const text = useMemo(() => container && { container, owner, block }, [block, container, owner]);
  const tags = (): ReactNode => text && (
    <GuideTags key="headings" files={files} text={text} names={names} onToggle={tag => keep(present => withGuideTag(present, text, { ...tag, reach }))} />
  );
  const panelRow = (setting: PageSetting): ReactNode => {
    if (setting.kind === "headings") return <PanelRow key="headings" label={words.settings.headings} isWide>{tags()}</PanelRow>;
    if (setting.kind === "entries") return text && <GuideEntries key="entries" files={files} text={text} names={names} onToggle={entry => keep(present => withGuideEntry(present, text, { ...entry, language }))} />;
    return <SettingRow key={setting.id} setting={setting} texts={texts} onSet={set(setting)} onDraft={draft(setting)} measure={() => frameHeight(subject.targetOf())} />;
  };

  const hasBoth = all.some(setting => isOfPage(setting) && isOfEvery(setting));
  const iconCount = settings.filter(({ kind }) => kind === "icon").length;
  const field = FIELD_PARTS.has(part.part) ? settings.find(({ kind }) => FIELD_KINDS.has(kind)) : undefined;
  /** What the bar itself changes, of what is set. */
  const quick = (setting: PageSetting): ReactNode => {
    const { id, kind, value } = setting;
    if (kind === "align") return <AlignButtons key={id} label={words.settings[id]} texts={texts} value={value} isPlace={id === "position"} onChoose={set(setting)} />;
    if (kind === "icon" && iconCount <= BAR_ICONS) return <IconButton key={id} label={words.settings[id]} texts={texts} value={plainText(value)} isDisabled={false} onChoose={set(setting)} />;
    if (kind === "headings" && !isSmallScreen) return tags();
    if (setting === field && !isSmallScreen) return <LiveInput key={id} label={words.settings[id]} className={styles.barField} value={plainText(value)} onDraft={draft(setting)} onWrite={set(setting)} />;
    return null;
  };

  const visible = settings.find(({ id }) => id === "visible");
  /** Whether the part has a panel: its options are there then, and the editor with all of them is reached from it. */
  const hasPanel = all.length > 0 || Boolean(rows);
  const own: BarAction[] = [
    ...(hasBoth ? [{ id: "everyPage", label: words.everyPage, icon: <FiGlobe aria-hidden />, isPressed: isEveryPage, isMain: true, onAct: () => setIsEveryPage(isOn => !isOn) }] : []),
    ...actions.filter(({ id }) => !hasPanel || id !== OPTIONS),
    ...(visible ? [{
      id: "hide", label: words.hide, icon: <FiEyeOff aria-hidden />, isMain: true,
      onAct: () => {
        set(visible)(false);
        onHidden();
      },
    }] : []),
    ...(hasPanel ? [{ id: OPTIONS, label: texts.options, icon: <FiSliders aria-hidden />, isPressed: isOpen, isMain: true, onAct: () => setIsOpen(isOn => !isOn) }] : []),
  ];

  const ofPage = settings.filter(isOfPage);
  const ofEvery = settings.filter(setting => !isOfPage(setting));
  const panel = isOpen && (
    <LivePanel title={fill(words.moreOptionsOf, { name: subject.name })} texts={texts} more={{ label: words.moreOptions, onAct: onAllOptions }} onClose={closePanel}>
      {hasBoth && <ReachButtons texts={texts} isEveryPage={isEveryPage} onChange={setIsEveryPage} />}
      <ul className={styles.rows}>{!isEveryPage && rows}{ofPage.map(panelRow)}</ul>
      {ofEvery.length > 0 && (
        <>
          <h3 className={styles.rowsTitle}>{words.onlyEveryPage}</h3>
          <ul className={styles.rows}>{ofEvery.map(panelRow)}</ul>
        </>
      )}
    </LivePanel>
  );

  return (
    <InPlaceBar subject={subject} texts={texts} actions={own} panel={panel || undefined} onLeave={onLeave} onClose={onClose}>
      {settings.map(quick)}
    </InPlaceBar>
  );
}
