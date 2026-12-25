import { ListingTable } from '@/components/data-table/listing-layout';
import {
    SelectionHeaderCheckbox,
    listingHeadCellClass,
    stickyLeftHeadCellClass,
    stickyRightHeadCellClass,
} from '@/components/data-table/table-primitives';
import { headerCheckedState } from '@/components/teams/show/use-id-selection';
import type { IdSelection } from '@/components/teams/show/use-id-selection';
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { AttendanceRow } from './attendance-row';
import { attendanceSpans } from './attendance-spans';
import { COLUMNS, COLUMN_COUNT, PINNED } from './table-columns';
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
                <col className="w-9" />
                <col className="w-[52px]" />
                <col className="w-[96px]" />
                {COLUMNS.map(({ label, widthClass }) => (
                    <col key={label} className={widthClass} />
                ))}
                <col className="w-[104px]" />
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
    const pinnedClass = cn(listingHeadCellClass, stickyLeftHeadCellClass);

    return (
        <TableHeader className="sticky top-0 z-20">
            <TableRow className="hover:bg-transparent">
                <TableHead
                    style={PINNED.checkbox}
                    className={cn(pinnedClass, 'print:hidden')}
                >
                    <SelectionHeaderCheckbox
                        checked={checkedState === true}
                        indeterminate={checkedState === 'indeterminate'}
                        onCheckedChange={() => selection.togglePage(pageIds)}
                        label={t('Select all visible attendances')}
                    />
                </TableHead>
                <TableHead
                    style={PINNED.serial}
                    className={cn(pinnedClass, 'text-center')}
                >
                    {t('S.No.')}
                </TableHead>
                <TableHead style={PINNED.date} className={pinnedClass}>
                    {t('Date')}
                </TableHead>
                {COLUMNS.map(({ label, headClass }) => (
                    <TableHead
                        key={label}
                        className={cn(listingHeadCellClass, headClass)}
                    >
                        {t(label)}
                    </TableHead>
                ))}
                <TableHead
                    className={cn(
                        listingHeadCellClass,
                        stickyRightHeadCellClass,
                        'text-right',
                    )}
                >
                    {t('Actions')}
                </TableHead>
            </TableRow>
        </TableHeader>
    );
}
