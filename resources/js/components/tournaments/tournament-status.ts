import { parseDateValue } from '@/lib/dates';

/** Where today falls in the tournament's dates. A missing end date means one day. */
export function tournamentStatus(
    dates: { date_from: string | null; date_to: string | null },
    t: (key: string) => string,
): string {
    const from = dates.date_from ? parseDateValue(dates.date_from) : null;
    const to = dates.date_to ? parseDateValue(dates.date_to) : from;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (!from && !to) {
        return t('Date pending');
    }

    if (from && today < from) {
        return t('Upcoming');
    }

    if (to && today > to) {
        return t('Completed');
    }

    return t('Ongoing');
}
