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
import type { InchargeHistoryRow } from '../show/types';
import { InchargeLink } from './incharge-link';

function HistoryRow({
    row,
    index,
}: {
    row: InchargeHistoryRow;
    index: number;
}) {
    const { t } = useTranslation();

    return (
        <TableRow>
            <TableCell className="text-center text-sm text-muted-foreground">
                {index + 1}
            </TableCell>
            <TableCell>
                <div className="font-medium">
                    <InchargeLink
                        inchargeId={row.incharge_id}
                        text={row.full_name}
                    />
                </div>
                <div className="text-xs text-muted-foreground">{row.rank}</div>
            </TableCell>
            <TableCell className="font-mono text-xs">
                <InchargeLink inchargeId={row.incharge_id} text={row.pno} />
            </TableCell>
            <TableCell className="text-xs">
                {formatDate(row.assigned_at)}
            </TableCell>
            <TableCell className="text-xs">
                {formatDate(row.removed_at)}
            </TableCell>
            <TableCell className="text-xs">{row.assigned_by?.name}</TableCell>
            <TableCell className="text-xs">{row.removed_by?.name}</TableCell>
            <TableCell>
                <Badge variant={row.is_current ? 'default' : 'secondary'}>
                    {row.is_current ? t('Current') : t('Past')}
                </Badge>
            </TableCell>
        </TableRow>
    );
}

/** Everyone who has been in charge of the team. */
export function InchargeHistory({
    history,
}: {
    history: InchargeHistoryRow[];
}) {
    const { t } = useTranslation();

    return (
        <div className="rounded-2xl border bg-card/70 p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                    <h3 className="text-base font-semibold">
                        {t('Team prabhari history')}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        {t(
                            'Track every incharge assignment, replacement, and removal for this team.',
                        )}
                    </p>
                </div>
            </div>
            <div className="overflow-hidden rounded-lg border">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/40">
                            <TableHead className="w-14 text-center">
                                {t('S.No.')}
                            </TableHead>
                            <TableHead>{t('Name')}</TableHead>
                            <TableHead className="w-32">{t('PNO')}</TableHead>
                            <TableHead className="w-36">
                                {t('Assigned on')}
                            </TableHead>
                            <TableHead className="w-36">
                                {t('Removed on')}
                            </TableHead>
                            <TableHead className="w-40">
                                {t('Assigned by')}
                            </TableHead>
                            <TableHead className="w-40">
                                {t('Removed by')}
                            </TableHead>
                            <TableHead className="w-28">
                                {t('Status')}
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {history.map((row, index) => (
                            <HistoryRow key={row.id} row={row} index={index} />
                        ))}
                        {history.length === 0 && (
                            <TableRow>
                                <TableCell
                                    colSpan={8}
                                    className="py-10 text-center text-sm text-muted-foreground"
                                >
                                    {t(
                                        'No team prabhari history recorded yet.',
                                    )}
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
