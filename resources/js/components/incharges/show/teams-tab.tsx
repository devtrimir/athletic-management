import {
    SerialCell,
    SerialHead,
} from '@/components/data-table/table-primitives';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import type { InchargeAssignment } from './types';

function AssignmentRow({
    assignment,
    number,
}: {
    assignment: InchargeAssignment;
    number: number;
}) {
    const { t } = useTranslation();
    const { team, is_current } = assignment;

    return (
        <TableRow>
            <SerialCell number={number} />
            <TableCell className="font-medium">{team?.name}</TableCell>
            <TableCell>{team?.session?.name ?? '—'}</TableCell>
            <TableCell>{team?.location_label || '—'}</TableCell>
            <TableCell>{formatDate(assignment.assigned_at)}</TableCell>
            <TableCell>
                <Badge variant={is_current ? 'default' : 'secondary'}>
                    {is_current ? t('Current') : t('Past')}
                </Badge>
            </TableCell>
            <TableCell className="text-xs">
                {assignment.assignment_reason || '—'}
            </TableCell>
        </TableRow>
    );
}

/** Teams the in-charge has been assigned to, newest first. */
export function InchargeTeamsTab({
    assignments = [],
}: {
    assignments?: InchargeAssignment[];
}) {
    const { t } = useTranslation();

    return (
        <div className="overflow-hidden rounded-md border bg-card">
            <Table>
                <TableHeader>
                    <TableRow>
                        <SerialHead />
                        <TableHead>{t('Team')}</TableHead>
                        <TableHead>{t('Session')}</TableHead>
                        <TableHead>{t('Location')}</TableHead>
                        <TableHead>{t('Assigned on')}</TableHead>
                        <TableHead>{t('Status')}</TableHead>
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
                                colSpan={7}
                                className="h-24 text-center text-muted-foreground"
                            >
                                {t('No team assignments recorded yet.')}
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
