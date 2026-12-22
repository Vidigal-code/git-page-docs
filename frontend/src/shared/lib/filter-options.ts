/** A text as a search compares it: in lower case and with no accents. */
function searchKey(text: string): string {
  return text.normalize("NFD").replaceAll(/\p{Diacritic}/gu, "").toLowerCase();
}

/** The options whose name has every word that was typed; all of them while nothing is typed. */
export function filterOptions<Option extends { label: string }>(options: ReadonlyArray<Option>, query: string): Option[] {
  const words = searchKey(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [...options];
  return options.filter((option) => {
    const name = searchKey(option.label);
    return words.every((word) => name.includes(word));
  });
}
