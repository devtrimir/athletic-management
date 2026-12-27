import type { AssignmentFormData } from './types';

type Schedule = Pick<
    AssignmentFormData,
    'start_date' | 'end_date' | 'training_start_time' | 'training_end_time'
>;

type ScheduleProblems = Partial<Record<keyof Schedule, string>>;

/** Problems with the dates, which are YYYY-MM-DD and so can be compared as text. */
function dateProblems(
    { start_date: start, end_date: end }: Schedule,
    t: (key: string) => string,
): ScheduleProblems {
    const problems: ScheduleProblems = {};

    if (!start) {
        problems.start_date = t('The start date field is required.');
    }

    if (!end) {
        problems.end_date = t('The end date field is required.');
    } else if (start && end < start) {
        problems.end_date = t(
            'The end date must be on or after the start date.',
        );
    }

    return problems;
}

/** Problems with the times, which are HH:mm. Both can be left empty, but not only one. */
function timeProblems(
    { training_start_time: start, training_end_time: end }: Schedule,
    t: (key: string) => string,
): ScheduleProblems {
    if (end && !start) {
        return {
            training_start_time: t(
                'The start time field is required when end time is present.',
            ),
        };
    }

    if (start && !end) {
        return {
            training_end_time: t(
                'The end time field is required when start time is present.',
            ),
        };
    }

    if (start && end <= start) {
        return {
            training_end_time: t('The end time must be after the start time.'),
        };
    }

    return {};
}

/** Found before sending, so that a chosen document is not uploaded for nothing. */
export function scheduleProblems(
    schedule: Schedule,
    t: (key: string) => string,
): ScheduleProblems {
    return { ...dateProblems(schedule, t), ...timeProblems(schedule, t) };
}
