import { oneOf } from "../config/config-value-reader";
import type { RouteGuideAlignment, RouteGuideEntryAlignment, RouteGuidePosition } from "../../model/types/route-guide";

export interface RouteGuideAlignmentSources {
  /** Where the guide stands, which is what placed its entries before they could be aligned. */
  position: RouteGuidePosition;
  /** `routeGuideBrandAlignment` of the route, as its configuration gives it. */
  route?: unknown;
  /** `routeGuideBrandAlignmentDefault` of the site, as its configuration gives it. */
  site?: unknown;
  /** Where the container style places the entries when neither the route nor the site says. */
  style?: unknown;
}

const isAlignment = oneOf<RouteGuideAlignment>({ left: true, center: true, right: true });

/**
 * Where the entries of a guide stand: where the route says, or else where the
 * site says, or else where the container style places them, on every screen.
 * A value that cannot be used counts as left out. With none they stay where
 * they stood before they could be aligned: in the middle of a centred guide
 * and of any guide on a narrow screen, at the left otherwise.
 */
export function resolveRouteGuideAlignment({ position, route, site, style }: RouteGuideAlignmentSources): RouteGuideEntryAlignment {
  const written = [route, site, style].find((value): value is RouteGuideAlignment => isAlignment(value));
  if (written) return { wide: written, narrow: written };
  return { wide: position === "center" ? "center" : "left", narrow: "center" };
}
