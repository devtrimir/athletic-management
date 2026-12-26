import {
    SerialCell,
    SerialHead,
} from '@/components/data-table/table-primitives';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { SessionTotals } from './types';

export function SessionTotalsTable({
    sessions,
    tableClassName,
}: {
    sessions: SessionTotals[];
    tableClassName?: string;
}) {
    const { t } = useTranslation();

    return (
        <section className="space-y-3">
            <h3 className="text-sm font-semibold">{t('Session totals')}</h3>
            <div
                className={cn(
                    'overflow-x-auto rounded-md border',
                    tableClassName,
                )}
            >
                <Table>
                    <TableHeader>
                        <TableRow>
                            <SerialHead />
                            <TableHead>{t('Session')}</TableHead>
                            <TableHead className="text-right">
                                {t('Participations')}
                            </TableHead>
                            <TableHead className="text-right">
                                {t('Achievements')}
                            </TableHead>
                            <TableHead className="text-right">
                                {t('Awards')}
                            </TableHead>
                            <TableHead className="text-right">
                                {t('GOLD')}
                            </TableHead>
                            <TableHead className="text-right">
                                {t('SILVER')}
                            </TableHead>
                            <TableHead className="text-right">
                                {t('BRONZE')}
                            </TableHead>
                            <TableHead className="text-right">
                                {t('MERIT')}
                            </TableHead>
                            <TableHead className="text-right">
                                {t('Points')}
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sessions.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={10}
                                    className="py-6 text-center text-sm text-muted-foreground"
                                >
                                    {t('No performance data yet.')}
                                </TableCell>
                            </TableRow>
                        ) : (
                            sessions.map((row, index) => (
                                <TableRow
                                    key={
                                        row.session.id ??
                                        `session-${row.points}`
                                    }
                                >
                                    <SerialCell number={index + 1} />
                                    <TableCell className="font-medium">
                                        {row.session.name ?? '—'}
                                    </TableCell>
                                    <TableCell className="text-right tabular-nums">
                                        {row.participation_count}
                                    </TableCell>
                                    <TableCell className="text-right tabular-nums">
                                        {row.achievement_count}
                                    </TableCell>
                                    <TableCell className="text-right tabular-nums">
                                        {row.award_count}
                                    </TableCell>
                                    <TableCell className="text-right tabular-nums">
                                        {row.medals.GOLD}
                                    </TableCell>
                                    <TableCell className="text-right tabular-nums">
                                        {row.medals.SILVER}
                                    </TableCell>
                                    <TableCell className="text-right tabular-nums">
                                        {row.medals.BRONZE}
                                    </TableCell>
                                    <TableCell className="text-right tabular-nums">
                                        {row.medals.MERIT}
                                    </TableCell>
                                    <TableCell className="text-right font-semibold tabular-nums">
                                        {row.points}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </section>
    );
}
