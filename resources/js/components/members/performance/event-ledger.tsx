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
import { GameLevelCell } from './game-level-cell';
import type { LedgerRow, LevelGroup } from './types';

function medalLabel(row: LedgerRow): string {
    if (row.achievement === null) {
        return '—';
    }

    return row.achievement.position !== null
        ? `${row.achievement.medal_type} #${row.achievement.position}`
        : row.achievement.medal_type;
}

function awardLabel(row: LedgerRow): string {
    if (row.awards.length === 0) {
        return '—';
    }

    return row.awards.map((award) => award.title).join(', ');
}

/** One table for each game level. */
export function EventLedger({
    groups,
    tableClassName,
}: {
    groups: LevelGroup[];
    tableClassName?: string;
}) {
    const { t } = useTranslation();

    return (
        <section className="space-y-3">
            <h3 className="text-sm font-semibold">{t('Event ledger')}</h3>
            {groups.length === 0 ? (
                <div className="rounded-md border py-6 text-center text-sm text-muted-foreground">
                    {t('No performance data yet.')}
                </div>
            ) : (
                groups.map((group) => (
                    <div key={group.key} className="space-y-2">
                        <h4 className="flex items-baseline justify-between text-sm font-medium">
                            <span>{group.label}</span>
                            <span className="text-muted-foreground tabular-nums">
                                {t('Points')}: {group.points}
                            </span>
                        </h4>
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
                                        <TableHead>{t('Tournament')}</TableHead>
                                        <TableHead>{t('Sport')}</TableHead>
                                        <TableHead>{t('Event')}</TableHead>
                                        <TableHead>{t('Medal')}</TableHead>
                                        <TableHead>{t('Awards')}</TableHead>
                                        <TableHead>{t('Game level')}</TableHead>
                                        <TableHead className="text-right">
                                            {t('Version')}
                                        </TableHead>
                                        <TableHead className="text-right">
                                            {t('Points')}
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {group.rows.map((row, index) => (
                                        <TableRow key={row.participation_id}>
                                            <SerialCell number={index + 1} />
                                            <TableCell>
                                                {row.session.name ?? '—'}
                                            </TableCell>
                                            <TableCell>
                                                {row.tournament?.name ?? '—'}
                                            </TableCell>
                                            <TableCell>
                                                {row.sport?.name ?? '—'}
                                            </TableCell>
                                            <TableCell>
                                                {row.event?.name ?? '—'}
                                            </TableCell>
                                            <TableCell>
                                                {medalLabel(row)}
                                            </TableCell>
                                            <TableCell className="max-w-64 text-sm">
                                                {awardLabel(row)}
                                            </TableCell>
                                            <TableCell>
                                                <GameLevelCell row={row} />
                                            </TableCell>
                                            <TableCell className="text-right tabular-nums">
                                                {row.scoring.version
                                                    ? `v${row.scoring.version}`
                                                    : '—'}
                                            </TableCell>
                                            <TableCell className="text-right font-semibold tabular-nums">
                                                {row.scoring.total_points}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                ))
            )}
        </section>
    );
}
