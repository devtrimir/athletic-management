import { Deferred } from '@inertiajs/react';
import {
    SerialCell,
    SerialHead,
} from '@/components/data-table/table-primitives';
import { TabSkeleton } from '@/components/shared/tab-skeleton';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { coachRoleLabel } from '@/lib/coach';
import { formatDate } from '@/lib/dates';
import type { CoachAssignment } from './types';

function AssignmentRow({
    assignment,
    number,
}: {
    assignment: CoachAssignment;
    number: number;
}) {
    const { t } = useTranslation();

    return (
        <TableRow>
            <SerialCell number={number} />
            <TableCell>
                {assignment.team_name ?? assignment.team?.name}
            </TableCell>
            <TableCell>
                {assignment.session_name ?? assignment.session?.name}
            </TableCell>
            <TableCell>{coachRoleLabel(assignment.role, t)}</TableCell>
            <TableCell>
                {assignment.is_current ? t('Current') : t('Historical')}
            </TableCell>
            <TableCell>{formatDate(assignment.assigned_at, '—')}</TableCell>
            <TableCell>{formatDate(assignment.removed_at, '—')}</TableCell>
            <TableCell>{assignment.notes}</TableCell>
        </TableRow>
    );
}

/** Teams the coach has worked with, current ones first. */
export function CoachAssignmentsTab({
    assignments = [],
}: {
    assignments?: CoachAssignment[];
}) {
    const { t } = useTranslation();

    return (
        <div className="rounded-xl border bg-card">
            <Deferred
                data="coachTeams"
                fallback={<TabSkeleton className="space-y-2 p-4" />}
            >
                <Table>
                    <TableHeader>
                        <TableRow>
                            <SerialHead />
                            <TableHead>{t('Team')}</TableHead>
                            <TableHead>{t('Session')}</TableHead>
                            <TableHead>{t('Role')}</TableHead>
                            <TableHead>{t('Current')}</TableHead>
                            <TableHead>{t('Assigned')}</TableHead>
                            <TableHead>{t('Removed')}</TableHead>
                            <TableHead>{t('Notes')}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {assignments.length > 0 ? (
                            assignments.map((assignment, index) => (
                                <AssignmentRow
                                    key={assignment.id}
                                    assignment={assignment}
                                    number={index + 1}
                                />
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={8}
                                    className="text-center text-muted-foreground"
                                >
                                    {t('No assignments yet.')}
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </Deferred>
        </div>
    );
}
