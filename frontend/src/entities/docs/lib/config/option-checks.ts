import type { ContainerAlignment } from "../../model/types/container-pagination";
import { oneOf } from "./config-value-reader";

/** Whether a written option is `true` or `false`. */
export function isSwitch(value: unknown): value is boolean {
  return typeof value === "boolean";
}

/** Whether a written option is a text that says something. */
export function isWrittenText(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

export const isAlignment = oneOf<ContainerAlignment>({ left: true, center: true, right: true });
