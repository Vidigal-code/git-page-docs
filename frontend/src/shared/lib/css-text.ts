/** The pieces of a text between the separators that stand outside every pair of parentheses; null when a pair is not closed. */
export function splitOutside(text: string, separator: " " | "," | ";"): string[] | null {
  const pieces: string[] = [];
  let depth = 0;
  let piece = "";
  for (const sign of text) {
    if (sign === "(") depth++;
    if (sign === ")") depth--;
    if (depth < 0) return null;
    if (sign === separator && depth === 0) {
      pieces.push(piece);
      piece = "";
    } else {
      piece += sign;
    }
  }
  if (depth !== 0) return null;
  return [...pieces, piece].map((part) => part.trim()).filter(Boolean);
}
