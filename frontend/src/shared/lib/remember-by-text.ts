/**
 * A function of a text that keeps its latest answers, so that a text it has
 * answered is answered again at no cost. The texts it keeps add up to a number
 * of characters at most: beyond it, the ones asked for longest ago are
 * forgotten first. A text longer than the limit is answered and not kept.
 */
export function rememberByText<Answer extends string | object>(answer: (text: string) => Answer, maxChars: number): (text: string) => Answer {
  const kept = new Map<string, Answer>();
  let keptChars = 0;

  return (text) => {
    const known = kept.get(text);
    if (known !== undefined) {
      // Asked for again, it is the last to be forgotten.
      kept.delete(text);
      kept.set(text, known);
      return known;
    }
    const fresh = answer(text);
    if (text.length > maxChars) return fresh;
    kept.set(text, fresh);
    keptChars += text.length;
    for (const oldest of kept.keys()) {
      if (keptChars <= maxChars) break;
      kept.delete(oldest);
      keptChars -= oldest.length;
    }
    return fresh;
  };
}
