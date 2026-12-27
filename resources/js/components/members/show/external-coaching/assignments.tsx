import { SerialCell } from '@/components/data-table/table-primitives';
import { Badge } from '@/components/ui/badge';
import { TableCell, TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDateRange } from '@/lib/dates';
import { RecordsTable } from './records-table';
import type { ExternalTraining } from './types';

export function Assignments({
    assignments,
}: {
    assignments: ExternalTraining[];
}) {
    const { t } = useTranslation();

    return (
        <RecordsTable
            headings={[
                t('Period'),
                t('External coach'),
                t('Venue'),
                t('Sport'),
                t('Status'),
            ]}
            emptyText={t('No external coaching assignments.')}
        >
            {assignments.map((assignment, index) => (
                <TableRow key={assignment.id}>
                    <SerialCell number={index + 1} />
                    <TableCell>
                        {formatDateRange(
                            assignment.start_date,
                            assignment.end_date,
                        )}
                    </TableCell>
                    <TableCell>
                        {assignment.external_coach?.name ?? '-'}
                    </TableCell>
                    <TableCell>
                        {assignment.training_venue?.name ?? '-'}
                    </TableCell>
                    <TableCell>{assignment.sport?.name ?? '-'}</TableCell>
                    <TableCell>
                        <Badge variant="outline">{t(assignment.status)}</Badge>
                    </TableCell>
                </TableRow>
            ))}
        </RecordsTable>
    );
}
