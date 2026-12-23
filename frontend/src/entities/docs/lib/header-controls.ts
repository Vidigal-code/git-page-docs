import type { HeaderControl, HeaderControlsOptions } from "../model/types/header-controls";

/** Whether the header draws a control: every one is drawn, except the ones the site turns off. */
export function showsHeaderControl(options: HeaderControlsOptions | undefined, control: HeaderControl): boolean {
  return options?.[control] !== false;
}
