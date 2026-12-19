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

type OptionName = keyof ContainerBackToTopOptions;

/** Options as a configuration file gives them: each value still has to be checked. */
type WrittenOptions = Partial<Record<OptionName, unknown>>;

/** The options the site ships with, which stand in for the ones a configuration leaves out or cannot use. */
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

function writtenOptions(options: ContainerBackToTopOptions | undefined): WrittenOptions {
  return isRecord(options) ? options : {};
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
  const written = [writtenOptions(route), writtenOptions(site)];
  const option = <T>(name: OptionName, isUsable: (value: unknown) => value is T, shipped: T): T =>
    written.map((options) => options[name]).find(isUsable) ?? shipped;
  if (!option("enabled", isBoolean, SHIPPED.enabled)) return undefined;
  return {
    minPageHeightViewports: option("minPageHeightViewports", isMinPageHeightViewports, SHIPPED.minPageHeightViewports),
    alignment: closingPaginationAlignment(pagination) ?? option("alignment", isAlignment, SHIPPED.alignment),
    display: option("display", isDisplay, SHIPPED.display),
    icon: option("icon", isNonEmptyText, SHIPPED.icon),
    iconSize: option("iconSize", isNonEmptyText, SHIPPED.iconSize),
  };
}
