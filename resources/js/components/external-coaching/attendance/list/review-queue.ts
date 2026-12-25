import type { AttendanceFilters } from './types';

type ReviewQueue = {
    value: string;
    label: string;
    /** The filter behind the queue, and its value when the queue is chosen. */
    filter: keyof AttendanceFilters;
    filterValue: string;
};

/** Shortcuts to the records that need attention. Each one sets a single filter. */
export const REVIEW_QUEUES: ReviewQueue[] = [
    {
        value: 'pending',
        label: 'Pending review',
        filter: 'review_status',
        filterValue: 'pending',
    },
    {
        value: 'flagged',
        label: 'Geo flagged',
        filter: 'flagged_only',
        filterValue: '1',
    },
    {
        value: 'outside_radius',
        label: 'Outside radius',
        filter: 'outside_radius_only',
        filterValue: '1',
    },
    {
        value: 'missing_location',
        label: 'Missing location',
        filter: 'missing_location_only',
        filterValue: '1',
    },
    {
        value: 'low_accuracy',
        label: 'Low accuracy',
        filter: 'low_accuracy_only',
        filterValue: '1',
    },
];

/** When several queues match the filters, the most specific one is shown. */
const MOST_SPECIFIC_FIRST = [
    'outside_radius',
    'missing_location',
    'low_accuracy',
    'flagged',
    'pending',
];

export function activeQueue(filters: AttendanceFilters): string | undefined {
    return MOST_SPECIFIC_FIRST.find((value) => {
        const queue = REVIEW_QUEUES.find((item) => item.value === value);

        return queue && filters[queue.filter] === queue.filterValue;
    });
}

/** Filter changes that open a queue, or leave it when no queue is given. */
export function queueFilters(
    value: string | undefined,
): Partial<AttendanceFilters> {
    const queue = REVIEW_QUEUES.find((item) => item.value === value);

    return {
        flagged_only: null,
        outside_radius_only: null,
        missing_location_only: null,
        low_accuracy_only: null,
        ...(queue && { [queue.filter]: queue.filterValue }),
    };
}
