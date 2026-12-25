/** Number of rows a cell covers. Undefined when a cell above covers this row. */
export type RowSpan = number | undefined;

/** Neighbouring rows with the same key share one cell. */
export function rowSpans(keys: string[]): RowSpan[] {
    return keys.map((key, index) => {
        if (index > 0 && keys[index - 1] === key) {
            return undefined;
        }

        let end = index + 1;

        while (end < keys.length && keys[end] === key) {
            end++;
        }

        return end - index;
    });
}
