/** Choices for a year, newest first. The server sends them in no fixed order. */
export function yearOptions(years: (string | number)[]) {
    return [...new Set(years.map(String))]
        .sort((a, b) => Number(b) - Number(a))
        .map((year) => ({ value: year, label: year }));
}
