import siteBaseline from "@/shared/config/site-baseline.json";
import { isMinPageHeightViewports } from "@/shared/lib/min-page-height-viewports";
import { isRecord, oneOf } from "../config/config-value-reader";
import type { ContainerBackToTopOptions, ContainerBackToTopSettings } from "../../model/types/container-back-to-top";
import type { ContainerAlignment, ContainerControlDisplay, ContainerPaginationOptions } from "../../model/types/container-pagination";

export interface ContainerBackToTopSources {
  /** The options of the site, for every container. */
  site: ContainerBackToTopOptions | undefined;
  /** The options of the route the container shows. */
  route: ContainerBackToTopOptions | undefined;
  /** The pagination of the container, when it has one. */
  pagination?: ContainerPaginationOptions;
}

const SHIPPED = siteBaseline.containerBackToTop as ContainerBackToTopSettings & { enabled: boolean };
const SHIPPED_PAGINATION_ALIGNMENT = siteBaseline.containerPagination.alignment as ContainerAlignment;

const isAlignment = oneOf<ContainerAlignment>({ left: true, center: true, right: true });
const isDisplay = oneOf<ContainerControlDisplay>({ icon: true, text: true });

function isBoolean(value: unknown): value is boolean {
  return typeof value === "boolean";
}

function isNonEmptyText(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

const validators = {
  enabled: isBoolean,
  minPageHeightViewports: isMinPageHeightViewports,
  alignment: isAlignment,
  display: isDisplay,
  icon: isNonEmptyText,
  iconSize: isNonEmptyText,
} satisfies Record<keyof ContainerBackToTopOptions, (value: unknown) => boolean>;

const optionNames = Object.keys(validators) as (keyof ContainerBackToTopOptions)[];

export function validBackToTopOptions(value: unknown): ContainerBackToTopOptions {
  if (!isRecord(value)) return {};
  return Object.fromEntries(optionNames.filter(name => validators[name](value[name])).map(name => [name, value[name]]));
}

/** Where the pagination that closes a container stands; nothing when the container has none at its end. */
function closingPaginationAlignment(pagination: ContainerPaginationOptions | undefined): ContainerAlignment | undefined {
  if (!pagination || pagination.placement === "top") return undefined;
  return isAlignment(pagination.alignment) ? pagination.alignment : SHIPPED_PAGINATION_ALIGNMENT;
}

/**
 * The back-to-top button of a container, or nothing when it is off. Each option
 * is the one of the route, or else the one of the site, or else the shipped one;
 * a value that cannot be used counts as left out.
 */
export function resolveContainerBackToTop({ site, route, pagination }: ContainerBackToTopSources): ContainerBackToTopSettings | undefined {
  const { enabled, ...settings } = { ...SHIPPED, ...validBackToTopOptions(site), ...validBackToTopOptions(route) };
  if (!enabled) return undefined;
  return { ...settings, alignment: closingPaginationAlignment(pagination) ?? settings.alignment };
}
