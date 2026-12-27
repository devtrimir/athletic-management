/** Makes a value safe to place inside HTML text or a quoted attribute. */
export function escapeHtml(value: string | null | undefined): string {
    return (value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}
