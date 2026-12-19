/** Where the guide of a document stands beside it. */
export type RouteGuidePosition = "center" | "left" | "right";

/** Where the entries of the guide of a document stand inside it. */
export type RouteGuideAlignment = "left" | "center" | "right";

/** The alignment of the entries of a guide, settled for a wide and for a narrow screen. */
export interface RouteGuideEntryAlignment {
  wide: RouteGuideAlignment;
  narrow: RouteGuideAlignment;
}
