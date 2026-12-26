/**
 * Opens an address in a new tab. Call it from a click, or the browser blocks it.
 * With noopener, window.open always returns null, so do not read that as "blocked".
 */
export function openInNewTab(url: string): void {
    window.open(url, '_blank', 'noopener,noreferrer');
}
