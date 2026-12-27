/** Address values that belong to the print page, not to the report's filters. */
const PRINT_KEYS = [
    'tab',
    'group_by',
    'page_mode',
    'print_sections',
    'page',
    'per_page',
];

/** The filters of the report the print was opened from. */
export function reportFilterParams(): URLSearchParams {
    const params = new URLSearchParams(window.location.search);

    PRINT_KEYS.forEach((key) => params.delete(key));
    // Written as `columns[]`, or as `columns[0]` by the server.
    [...params.keys()]
        .filter((key) => key.startsWith('columns['))
        .forEach((key) => params.delete(key));

    return params;
}

/** Remembers a print setting in the address, so a reload keeps it. */
export function rememberPrintSetting(key: string, value: string): void {
    const params = new URLSearchParams(window.location.search);

    params.set(key, value);
    window.history.replaceState(
        window.history.state,
        '',
        `${window.location.pathname}?${params.toString()}`,
    );
}
