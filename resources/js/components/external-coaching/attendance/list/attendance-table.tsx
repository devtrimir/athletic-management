import {
    EmptyRow,
    ListingColumnHeads,
} from '@/components/data-table/listing-columns';
import { ListingTable } from '@/components/data-table/listing-table';
import { SelectionHeaderCheckbox } from '@/components/data-table/table-primitives';
import { TableBody, TableHeader, TableRow } from '@/components/ui/table';
import { headerCheckedState } from '@/hooks/use-id-selection';
import type { IdSelection } from '@/hooks/use-id-selection';
import { useTranslation } from '@/hooks/use-translation';
import { AttendanceRow } from './attendance-row';
import { attendanceSpans } from './attendance-spans';
import type { PaginatedAttendances } from './types';

export function AttendanceTable({
    attendances,
    selection,
    canReview,
}: {
    attendances: PaginatedAttendances;
    selection: IdSelection;
    canReview: boolean;
}) {
    const { t } = useTranslation();
    const rows = attendances.data;
    const spans = attendanceSpans(rows);

    return (
        <ListingTable>
            <AttendanceTableHeader
                pageIds={rows.map(({ id }) => id)}
                selection={selection}
            />
            <TableBody>
                {rows.length === 0 && (
                    <EmptyRow>{t('No attendance records found.')}</EmptyRow>
                )}
                {rows.map((attendance, index) => (
                    <AttendanceRow
                        key={attendance.id}
                        attendance={attendance}
                        spans={spans[index]}
                        serial={(attendances.from ?? 1) + index}
                        isSelected={selection.ids.has(attendance.id)}
                        onToggle={() => selection.toggle(attendance.id)}
                        canReview={canReview}
                    />
                ))}
            </TableBody>
        </ListingTable>
    );
}

function AttendanceTableHeader({
    pageIds,
    selection,
}: {
    pageIds: number[];
    selection: IdSelection;
}) {
    const { t } = useTranslation();
    const checkedState = headerCheckedState(pageIds, selection.ids);

    return (
        <TableHeader className="sticky top-0 z-20">
            <TableRow className="hover:bg-transparent">
                <ListingColumnHeads
                    selectAll={
                        <SelectionHeaderCheckbox
                            checked={checkedState === true}
                            indeterminate={checkedState === 'indeterminate'}
                            onCheckedChange={() =>
                                selection.togglePage(pageIds)
                            }
                            label={t('Select all visible attendances')}
                        />
                    }
                />
            </TableRow>
        </TableHeader>
    );
}
