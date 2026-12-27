/** "Boxing, Judo", or a dash when there are none. */
export function joinNames(items: { name: string }[]): string {
    return items.map(({ name }) => name).join(', ') || '-';
}
