import siteBaseline from "@/shared/config/site-baseline.json";
import type { ContainerActionsOptions, ContainerActionsSettings } from "../../model/types/container-actions";
import { isRecord } from "../config/config-value-reader";
import { isAlignment, isSwitch, isWrittenText } from "../config/option-checks";

/** The bar of a container as every site starts with it. */
export const SHIPPED_CONTAINER_ACTIONS = siteBaseline.containerActions as ContainerActionsSettings;

/** The entries of a group that can be used, over the ones there were: a name no action has changes nothing. */
function withEntries<Value, Name extends string>(before: Record<Name, Value>, written: unknown, isValid: (value: unknown) => value is Value): Record<Name, Value> {
  if (!isRecord(written)) return before;
  const names = Object.keys(before) as Name[];
  return { ...before, ...Object.fromEntries(names.filter(name => isValid(written[name])).map(name => [name, written[name]])) };
}

function withOptions(before: ContainerActionsSettings, written: unknown): ContainerActionsSettings {
  if (!isRecord(written)) return before;
  return {
    alignment: isAlignment(written.alignment) ? written.alignment : before.alignment,
    controls: withEntries(before.controls, written.controls, isSwitch),
    icons: withEntries(before.icons, written.icons, isWrittenText),
    iconSize: isWrittenText(written.iconSize) ? written.iconSize : before.iconSize,
  };
}

/**
 * The bar above the content of a container. Each option is the one of the
 * route, or else the one of the site, or else the shipped one; a value that
 * cannot be used counts as left out.
 */
export function resolveContainerActions(site: ContainerActionsOptions | undefined, route: ContainerActionsOptions | undefined): ContainerActionsSettings {
  return withOptions(withOptions(SHIPPED_CONTAINER_ACTIONS, site), route);
}
