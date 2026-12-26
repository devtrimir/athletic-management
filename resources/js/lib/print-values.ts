/** False for a value that would print as an empty cell. */
export function hasPrintableValue(value: unknown): boolean {
    return value !== null && value !== undefined && value !== '';
}

export function humanizeCode(value: string): string {
    return value
        .replace(/[_-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase()
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

/** Translated value for print sheets, or readable text when no translation exists. */
export function printValue(
    value: string | number | null | undefined,
    t: (key: string) => string,
): string | number | null {
    if (value === null || value === undefined || value === '') {
        return null;
    }

    if (typeof value === 'number') {
        return value;
    }

    const translated = t(value);

    return translated === value ? humanizeCode(value) : translated;
}
