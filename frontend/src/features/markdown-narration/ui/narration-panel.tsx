"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { FiVolume2 } from "@react-icons/all-files/fi/FiVolume2";
import { FiPlay } from "@react-icons/all-files/fi/FiPlay";
import { FiPause } from "@react-icons/all-files/fi/FiPause";
import { FiSquare } from "@react-icons/all-files/fi/FiSquare";
import { FiChevronDown } from "@react-icons/all-files/fi/FiChevronDown";
import { SelectionDialog } from "@/shared/ui/selection-dialog";
import type { NarrationController } from "../model/use-markdown-narration";
import type { NarrationLabels } from "../model/narration-labels";
import { NARRATION_RATE, NARRATION_VOLUME } from "../model/narration-settings";
import styles from "./narration-panel.module.css";

interface NarrationPanelProps {
  controller: NarrationController;
  labels: NarrationLabels;
  closeLabel?: string;
}

interface NarrationVoiceSelectorProps extends NarrationPanelProps {
  id: string;
}

function NarrationVoiceSelector({ controller, labels, closeLabel, id }: Readonly<NarrationVoiceSelectorProps>): ReactNode {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const options = [
    { id: "", label: labels.narrationAutomaticVoice },
    ...controller.voices.map((voice) => ({ id: voice.voiceURI, label: `${voice.name} (${voice.lang})` })),
  ];
  const selectedLabel = options.find((option) => option.id === controller.voiceUri)?.label ?? labels.narrationAutomaticVoice;
  const closeDialog = (): void => {
    setIsOpen(false);
    triggerRef.current?.focus();
  };
  const selectVoice = (voiceUri: string): void => {
    controller.setVoiceUri(voiceUri);
    closeDialog();
  };
  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className={styles.voiceTrigger}
        aria-label={labels.narrationVoice}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
      >
        <span>{selectedLabel}</span>
        <FiChevronDown aria-hidden="true" focusable="false" />
      </button>
      {isOpen && (
        <SelectionDialog
          title={labels.narrationVoice}
          size="wide"
          closeLabel={closeLabel}
          options={options}
          selectedId={controller.voiceUri}
          onSelect={selectVoice}
          onClose={closeDialog}
        />
      )}
    </>
  );
}

export function NarrationPanel({ controller, labels, closeLabel }: Readonly<NarrationPanelProps>): ReactNode {
  const id = useId();
  const active = controller.status === "speaking" || controller.status === "paused";
  const statuses = {
    idle: labels.narrationReady,
    speaking: labels.narrationSpeaking,
    paused: labels.narrationPaused,
    error: labels.narrationError,
  };
  const startAction = { run: controller.start, label: labels.narrationStart, Icon: FiPlay };
  const actions = {
    idle: startAction,
    error: startAction,
    speaking: { run: controller.pause, label: labels.narrationPause, Icon: FiPause },
    paused: { run: controller.resume, label: labels.narrationResume, Icon: FiPlay },
  };
  const primaryAction = actions[controller.status];
  return (
    <details className={styles.panel}>
      <summary>
        <FiVolume2 aria-hidden="true" focusable="false" />
        {labels.narrationTitle}
        <FiChevronDown className={styles.disclosureArrow} aria-hidden="true" focusable="false" />
      </summary>
      {controller.supported ? (
        <div className={styles.content}>
          <fieldset className={styles.settings} disabled={active} aria-describedby={`${id}-hint`}>
            <legend className={styles.legend}>{labels.narrationTitle}</legend>
            <label htmlFor={`${id}-voice`}>
              <span className={styles.labelText}>{labels.narrationVoice}</span>
              <NarrationVoiceSelector id={`${id}-voice`} controller={controller} labels={labels} closeLabel={closeLabel} />
            </label>
            <label htmlFor={`${id}-rate`}>
              <span className={styles.labelText}>{labels.narrationRate} <span className={styles.value}>{controller.rate}×</span></span>
              <span className={styles.rangeControl}>
                <input id={`${id}-rate`} type="range" min={NARRATION_RATE.min} max={NARRATION_RATE.max} step={NARRATION_RATE.step} value={controller.rate} onChange={(event) => controller.setRate(event.target.valueAsNumber)} />
              </span>
            </label>
            <label htmlFor={`${id}-volume`}>
              <span className={styles.labelText}>{labels.narrationVolume} <span className={styles.value}>{Math.round(controller.volume * 100)}%</span></span>
              <span className={styles.rangeControl}>
                <input id={`${id}-volume`} type="range" min={NARRATION_VOLUME.min} max={NARRATION_VOLUME.max} step={NARRATION_VOLUME.step} value={controller.volume} onChange={(event) => controller.setVolume(event.target.valueAsNumber)} />
              </span>
            </label>
          </fieldset>
          <p id={`${id}-hint`} className={styles.hint}>{labels.narrationSettingsHint}</p>
          <div className={styles.actions}>
            <button type="button" onClick={primaryAction.run}><primaryAction.Icon aria-hidden="true" />{primaryAction.label}</button>
            <button type="button" onClick={controller.stop} disabled={!active}><FiSquare aria-hidden="true" />{labels.narrationStop}</button>
            <output aria-live="polite" className={styles.status}>{statuses[controller.status]}</output>
          </div>
        </div>
      ) : <p className={styles.content}>{labels.narrationUnsupported}</p>}
    </details>
  );
}
