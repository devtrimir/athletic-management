import { downloadCsv } from '@/lib/csv';
import { todayIsoDate } from '@/lib/dates';
import { joinNames } from '../join-names';
import type { ListedExternalCoach } from './types';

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

/** Saves the coaches as a CSV file, numbered from 1. */
export function exportCoaches(
    coaches: ListedExternalCoach[],
    t: (key: string) => string,
): void {
    const rows = coaches.map((coach, index) => [
        index + 1,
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
