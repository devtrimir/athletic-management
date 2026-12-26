import { downloadCsv } from '@/lib/csv';
import { todayIsoDate } from '@/lib/dates';
import { COLUMN_LABELS } from './describe-assignment';
import type { AssignmentDescription, DetailRow } from './describe-assignment';

export function exportAssignments(
    coachId: number,
    assignments: AssignmentDescription[],
    t: (key: string) => string,
): void {
    downloadCsv(
        `external-coach-${coachId}-assignments-${todayIsoDate()}`,
        COLUMN_LABELS.map((label) => t(label)),
        assignments.map((assignment, index) => [
            index + 1,
            oneLine(assignment.player),
            oneLine(assignment.training),
            oneLine(assignment.status),
            oneLine(assignment.timeline),
        ]),
    );
}

function oneLine(rows: DetailRow[]): string {
    return rows.map(({ label, value }) => `${label}: ${value}`).join(' | ');
}
