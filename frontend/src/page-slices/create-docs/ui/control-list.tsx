"use client";

import type { StudioTexts } from "../content";
import type { JsonObject, JsonValue } from "../model/project";
import { controlIcon, isControlOn, withControl, withControlIcon, type SiteControl } from "../model/site-controls";
import { IconButton } from "./field-pickers";
import styles from "./studio.module.css";

interface ControlListProps {
  controls: readonly SiteControl[];
  /** The settings of the part of the site that draws the controls. */
  value: JsonValue;
  /** The settings a site starts with, for what the part does not write. */
  defaults: JsonObject;
  texts: StudioTexts;
  onChange: (value: JsonValue) => void;
}

/**
 * What a part of the site draws, one row each: the icon it is drawn with,
 * which opens every icon there is, its name, and the switch that draws it or
 * leaves it out. It writes the same settings the form under it shows.
 */
export function ControlList({ controls, value, defaults, texts, onChange }: Readonly<ControlListProps>) {
  return (
    <section className={styles.controlList} aria-label={texts.controlsTitle}>
      <h4 className={styles.controlListTitle}>{texts.controlsTitle}</h4>
      <p className={styles.hint}>{texts.controlsHint}</p>
      <ul className={styles.controlRows}>
        {controls.map((control) => {
          const name = texts.controls[control.id];
          return (
            <li key={control.id} className={styles.controlRow}>
              {control.icon === undefined ? <span className={styles.controlNoIcon} aria-hidden /> : (
                <IconButton label={name} texts={texts} value={controlIcon(control, value, defaults)} isDisabled={false} onChoose={tag => onChange(withControlIcon(value, control, tag))} />
              )}
              <span className={styles.controlName}>{name}</span>
              {control.flag && (
                <input type="checkbox" role="switch" className={styles.switch} aria-label={`${texts.show}: ${name}`} title={texts.show}
                  checked={isControlOn(control, value, defaults)} onChange={event => onChange(withControl(value, control, event.target.checked))} />
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
