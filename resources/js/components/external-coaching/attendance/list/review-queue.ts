import type { AttendanceFilters } from './types';

type QueueFilter =
    | 'review_status'
    | 'flagged_only'
    | 'outside_radius_only'
    | 'missing_location_only'
    | 'low_accuracy_only';

export type ReviewQueue = {
    value: string;
    label: string;
    /** The filter behind the queue, and its value when the queue is chosen. */
    filter: QueueFilter;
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
        const queue = findQueue(value);

        return queue && filters[queue.filter] === queue.filterValue;
    });
}

/**
 * Filter changes that leave the shown queue and open another one, if given.
 * Only the filter of the shown queue is reset, so a review status that was
 * chosen next to a queue stays.
 */
export function queueFilters(
    value: string | undefined,
    filters: AttendanceFilters,
): Partial<AttendanceFilters> {
    const shown = findQueue(activeQueue(filters));
    const next = findQueue(value);

    return {
        ...(shown && { [shown.filter]: null }),
        ...(next && { [next.filter]: next.filterValue }),
    };
}

function findQueue(value: string | undefined): ReviewQueue | undefined {
    return REVIEW_QUEUES.find((queue) => queue.value === value);
}
