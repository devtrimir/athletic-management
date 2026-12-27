import { SerialCell } from '@/components/data-table/table-primitives';
import { TableCell, TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { percentageLabel } from './percentage-label';
import { RecordsTable } from './records-table';
import type { AttendanceMonth } from './types';
import { useTabAddress } from './use-tab-address';

/** One row per month. The list scrolls by itself, so the days below stay near after many years. */
export function AttendanceMonths({
    months,
    selected,
}: {
    months: AttendanceMonth[];
    selected: string | null;
}) {
    const { t } = useTranslation();
    const { open } = useTabAddress();

    return (
        <RecordsTable
            headings={[
                t('Month'),
                t('Days marked'),
                t('Present'),
                t('Late'),
                t('Absent'),
                t('Excused'),
                t('Attendance %'),
                t('Not marked'),
                t('Pending review'),
                t('Rejected'),
            ]}
            emptyText={t('No attendance records found.')}
            scrolls
        >
            {months.map((row, index) => (
                <MonthRow
                    key={row.month}
                    row={row}
                    serial={index + 1}
                    isSelected={row.month === selected}
                    onSelect={() => open({ month: row.month })}
                />
            ))}
        </RecordsTable>
    );
}

/** A click anywhere in the row chooses the month; the button is for the keyboard. */
function MonthRow({
    row,
    serial,
    isSelected,
    onSelect,
}: {
    row: AttendanceMonth;
    serial: number;
    isSelected: boolean;
    onSelect: () => void;
}) {
    const numbers = [
        row.days,
        row.present,
        row.late,
        row.absent,
        row.excused,
        percentageLabel(row.percentage),
        row.not_marked,
        row.pending,
        row.rejected,
    ];

    return (
        <TableRow
            className="cursor-pointer"
            data-state={isSelected ? 'selected' : undefined}
            onClick={onSelect}
        >
            <SerialCell number={serial} />
            <TableCell>
                <button
                    type="button"
                    aria-pressed={isSelected}
                    className="font-medium whitespace-nowrap text-primary group-hover/row:underline"
                >
                    {row.label}
                </button>
            </TableCell>
            {numbers.map((number, column) => (
                <TableCell key={column} className="tabular-nums">
                    {number}
                </TableCell>
            ))}
        </TableRow>
    );
}
