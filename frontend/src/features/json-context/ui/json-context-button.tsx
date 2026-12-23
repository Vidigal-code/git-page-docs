"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import { ControlIcon, type ControlIconConfig } from "@/shared/ui/control-icon";
import { FiAlertCircle } from "@/shared/ui/fallback-icons";
import type { JsonContextDialogProps } from "./json-context-dialog";

// The dialog is read the first time the button opens it: a page that never opens it carries only the button.
const JsonContextDialog = dynamic(
  () => import("./json-context-dialog").then((module) => module.JsonContextDialog),
  { ssr: false },
);

type JsonContextButtonProps = Omit<JsonContextDialogProps, "onClose"> & {
  /** What the button opens: its tooltip, and its name for screen readers. */
  label: string;
  /** The icon the site chose for it; without one it is drawn with its own. */
  icon?: ControlIconConfig;
  className?: string;
};

/**
 * The button of the JSON context: it opens, in a dialog over the page, the
 * file of each language the documentation is written in. No file is asked for
 * until the dialog is open.
 */
export function JsonContextButton({ label, icon, className, ...dialog }: Readonly<JsonContextButtonProps>) {
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);
  const ownIcon = <FiAlertCircle aria-hidden />;

  return (
    <>
      <button type="button" className={className} onClick={() => setIsOpen(true)} aria-label={label} title={label} aria-haspopup="dialog" data-testid="json-context-button">
        {icon ? <ControlIcon icon={icon} fallback={ownIcon} /> : ownIcon}
      </button>
      {isOpen && <JsonContextDialog {...dialog} onClose={close} />}
    </>
  );
}
