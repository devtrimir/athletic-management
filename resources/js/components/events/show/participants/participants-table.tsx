import {
    Table,
    TableBody,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { ParticipantRowActionsProps } from './participant-row-actions';
import type { ParticipantRow } from './participant-rows';
import { ParticipantTableRow } from './participant-table-row';

const COLUMNS = [
    { label: 'S.No.', className: 'w-12 text-center' },
    { label: 'Participant name', className: 'min-w-56' },
    { label: 'Position', className: 'w-24 text-center' },
    { label: 'Medal', className: 'w-40 text-center' },
    { label: 'Merit record', className: 'w-56 text-center' },
    { label: 'Remarks', className: 'min-w-48' },
    { label: 'Actions', className: 'w-24 border-r-0 text-right' },
];

export function ParticipantsTable({
    rows,
    ...actions
}: { rows: ParticipantRow[] } & Omit<ParticipantRowActionsProps, 'row'>) {
    const { t } = useTranslation();

    return (
        <div className="overflow-x-auto rounded-xl border border-slate-300 dark:border-slate-700">
            <Table>
                <TableHeader>
                    <TableRow className="border-b border-slate-300 bg-slate-100 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900">
                        {COLUMNS.map(({ label, className }) => (
                            <TableHead
                                key={label}
                                className={cn(
                                    'border-r border-slate-300 text-xs font-semibold tracking-wide text-slate-700 uppercase dark:border-slate-700 dark:text-slate-200',
                                    className,
                                )}
                            >
                                {t(label)}
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {rows.map((row, index) => (
                        <ParticipantTableRow
                            key={row.participation.id}
                            row={row}
                            serial={index + 1}
                            {...actions}
                        />
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
