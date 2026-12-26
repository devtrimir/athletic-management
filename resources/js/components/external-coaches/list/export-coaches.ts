import { downloadCsv } from '@/lib/csv';
import { todayIsoDate } from '@/lib/dates';
import { joinNames } from '../join-names';
import type { PaginatedExternalCoaches } from './types';

const HEADINGS = [
    'S.No.',
    'Name',
    'Email',
    'Phone',
    'Sports',
    'Training venues',
    'Experience',
    'Active players',
    'Status',
];

/** Exports the ticked coaches, or the whole page when none is ticked. */
export function exportCoaches(
    { data: coaches, from }: PaginatedExternalCoaches,
    selectedIds: Set<number>,
    t: (key: string) => string,
): void {
    const rows = coaches
        .map((coach, index) => ({ coach, serial: (from ?? 1) + index }))
        .filter(
            ({ coach }) => selectedIds.size === 0 || selectedIds.has(coach.id),
        )
        .map(({ coach, serial }) => [
            serial,
            coach.name,
            coach.email,
            coach.phone ?? '-',
            joinNames(coach.sports),
            joinNames(coach.training_venues),
            coach.experience_years ?? '-',
            coach.active_coached_players_count,
            t(coach.status),
        ]);

    downloadCsv(
        `external-coaches-${todayIsoDate()}`,
        HEADINGS.map((heading) => t(heading)),
        rows,
    );
}
