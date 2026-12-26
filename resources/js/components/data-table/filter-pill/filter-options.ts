import type { FilterOption } from '@/components/shared/filter-select';

/** Turns `{ id, name }` records into filter options. */
export function namedOptions(
    items: { id: number; name: string }[],
): FilterOption[] {
    return items.map((item) => ({ value: String(item.id), label: item.name }));
}

/** Options for an `is_active` column. */
export function activeStatusOptions(
    t: (key: string) => string,
): FilterOption[] {
    return [
        { value: 'true', label: t('Active') },
        { value: 'false', label: t('Inactive') },
    ];
}

/** Distinct values of a column as options, skipping blanks. */
export function distinctOptions(
    values: (string | null | undefined)[],
): FilterOption[] {
    const present = values.filter((value): value is string => Boolean(value));

    return [...new Set(present)]
        .sort()
        .map((value) => ({ value, label: value }));
}
