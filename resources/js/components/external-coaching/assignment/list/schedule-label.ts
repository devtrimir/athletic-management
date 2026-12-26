import { formatTimeRange } from '@/lib/dates';
import { sortedTrainingDays } from '@/lib/external-coaching';
import type { ListedAssignment } from './types';

const SHORT_DAYS: Record<string, string> = {
    monday: 'Mon',
    tuesday: 'Tue',
    wednesday: 'Wed',
    thursday: 'Thu',
    friday: 'Fri',
    saturday: 'Sat',
    sunday: 'Sun',
};

/** "Mon, Wed · 6:00 AM–8:00 AM", or a dash without days and times. */
export function scheduleLabel(
    assignment: ListedAssignment,
    t: (key: string) => string,
): string {
    const days = sortedTrainingDays(assignment.training_days)
        .map((day) => t(SHORT_DAYS[day] ?? day))
        .join(', ');
    const time = formatTimeRange(
        assignment.training_start_time,
        assignment.training_end_time,
        '–',
    );

    return [days, time].filter(Boolean).join(' · ') || '-';
}
