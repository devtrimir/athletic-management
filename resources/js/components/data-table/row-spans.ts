/** Number of rows a cell covers. Undefined when a cell above covers this row. */
export type RowSpan = number | undefined;

/** Neighbouring rows with the same key share one cell, up to `maxRows` rows. */
export function rowSpans(keys: string[], maxRows = Infinity): RowSpan[] {
    const spans: RowSpan[] = keys.map(() => undefined);
    let start = 0;

    keys.forEach((key, index) => {
        if (key !== keys[start] || index - start >= maxRows) {
            start = index;
        }

        spans[start] = index - start + 1;
    });

    return spans;
}
