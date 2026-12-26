/** "pending_approval" -> "Pending approval". */
export function humanize(value: string): string {
    const text = value.replaceAll('_', ' ');

    return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Translates a raw value key ("pending_approval", "monday", "single_mark")
 * through the language files. Without an entry for the key, the readable
 * text ("Pending approval") is translated instead.
 */
export function translateValue(
    value: string | null | undefined,
    t: (key: string) => string,
): string {
    if (!value) {
        return '-';
    }

    const translated = t(value);

    return translated !== value ? translated : t(humanize(value));
}
