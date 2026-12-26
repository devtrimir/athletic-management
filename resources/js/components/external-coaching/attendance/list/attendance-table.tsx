import {
    ActionsHead,
    ListingColumnHeads,
    ListingColumnWidths,
} from '@/components/data-table/listing-columns';
import { ListingTable } from '@/components/data-table/listing-table';
import {
    SelectionHeaderCheckbox,
    listingHeadCellClass,
    pinnedStyle,
    stickyLeftHeadCellClass,
} from '@/components/data-table/table-primitives';
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { headerCheckedState } from '@/hooks/use-id-selection';
import type { IdSelection } from '@/hooks/use-id-selection';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { AttendanceRow } from './attendance-row';
import { attendanceSpans } from './attendance-spans';
import { ACTIONS_WIDTH, COLUMNS, COLUMN_COUNT, PINNED } from './table-columns';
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
        <ListingTable minWidth={1600} className="table-auto" centered>
            <colgroup>
                <col style={{ width: PINNED.checkbox.width }} />
                <ListingColumnWidths columns={COLUMNS} />
                <col style={{ width: ACTIONS_WIDTH }} />
            </colgroup>
            <AttendanceTableHeader
                pageIds={rows.map(({ id }) => id)}
                selection={selection}
            />
            <TableBody>
                {rows.length === 0 && (
                    <TableRow>
                        <TableCell
                            colSpan={COLUMN_COUNT}
                            className="py-12 text-center text-muted-foreground"
                        >
                            {t('No attendance records found.')}
                        </TableCell>
                    </TableRow>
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
                <TableHead
                    style={pinnedStyle(
                        PINNED.checkbox.left,
                        PINNED.checkbox.width,
                    )}
                    className={cn(
                        listingHeadCellClass,
                        stickyLeftHeadCellClass,
                        'print:hidden',
                    )}
                >
                    <SelectionHeaderCheckbox
                        checked={checkedState === true}
                        indeterminate={checkedState === 'indeterminate'}
                        onCheckedChange={() => selection.togglePage(pageIds)}
                        label={t('Select all visible attendances')}
                    />
                </TableHead>
                <ListingColumnHeads columns={COLUMNS} />
                <ActionsHead />
            </TableRow>
        </TableHeader>
    );
}
