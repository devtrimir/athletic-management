import { isoDate } from '@/lib/dates';

/** Quick choice of a date range; the range is the first and last day (YYYY-MM-DD). */
export type DateRangePreset = {
    label: string;
    range: () => [string, string];
};

export function dateRangePresets(
    t: (key: string) => string,
): DateRangePreset[] {
    const daysBack = (days: number): [string, string] => {
        const start = new Date();
        start.setDate(start.getDate() - days);

        return [isoDate(start), isoDate(new Date())];
    };

    return [
        { label: t('Today'), range: () => daysBack(0) },
        { label: t('Last 7 days'), range: () => daysBack(6) },
        { label: t('Last 30 days'), range: () => daysBack(29) },
        {
            label: t('This month'),
            range: () => {
                const now = new Date();

                return [
                    isoDate(new Date(now.getFullYear(), now.getMonth(), 1)),
                    isoDate(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
                ];
            },
        },
    ];
}
