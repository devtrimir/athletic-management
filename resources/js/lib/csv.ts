type CsvValue = string | number | null | undefined;

function csvLine(values: CsvValue[]): string {
    return values
        .map((value) => `"${String(value ?? '').replaceAll('"', '""')}"`)
        .join(',');
}

/** Saves the rows as a CSV file. `filename` comes without the extension. */
export function downloadCsv(
    filename: string,
    headings: string[],
    rows: CsvValue[][],
): void {
    const csv = [headings, ...rows].map(csvLine).join('\n');
    // Excel shows Hindi text correctly only when the file starts with this mark.
    const blob = new Blob([`\uFEFF${csv}`], {
        type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `${filename}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}
