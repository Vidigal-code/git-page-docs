export interface Page<Item> {
    readonly items: readonly Item[];
    /** From zero, and always a page that exists. */
    readonly index: number;
    readonly count: number;
}

/** One page of the items; a page past the end, as after a deletion, becomes the last one. */
export function paginate<Item>(items: readonly Item[], requestedIndex: number, size: number): Page<Item> {
    const count = Math.max(1, Math.ceil(items.length / size));
    const index = Math.min(Math.max(requestedIndex, 0), count - 1);
    return { items: items.slice(index * size, (index + 1) * size), index, count };
}
