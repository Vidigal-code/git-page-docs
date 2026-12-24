/** A point of the window. */
export interface Point {
  x: number;
  y: number;
}

/** The run of text a point of the page is in, and how far in it. Undefined in a browser that does not tell, and where the point is in no text. */
export function textAt({ x, y }: Point): { node: Node; offset: number } | undefined {
  if (!("caretPositionFromPoint" in document)) return undefined;
  const position = document.caretPositionFromPoint(x, y);
  return position?.offsetNode.nodeType === Node.TEXT_NODE ? { node: position.offsetNode, offset: position.offset } : undefined;
}

/** Where the caret is on the page; undefined where nothing is drawn, and in a browser that does not tell. */
export function caretBox(): DOMRect | undefined {
  const selection = document.getSelection();
  const range = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : undefined;
  return range && "getClientRects" in range ? range.getClientRects()[0] : undefined;
}
