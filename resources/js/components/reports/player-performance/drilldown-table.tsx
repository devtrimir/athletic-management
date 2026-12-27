import { Fragment } from 'react';
import {
    SerialCell,
    SerialHead,
} from '@/components/data-table/table-primitives';
import { levelGroups } from '@/components/members/performance/ledger-totals';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import type { DrilldownRow } from './types';

function ResultRow({ row, number }: { row: DrilldownRow; number: number }) {
    const { t } = useTranslation();
    const medal = row.achievement?.medal_type;
    const awards = row.awards.map((award) => award.title).join(', ');

    return (
        <TableRow>
            <SerialCell number={number} />
            <TableCell>{row.member.full_name ?? '—'}</TableCell>
            <TableCell>{row.session.name ?? '—'}</TableCell>
            <TableCell>{row.sport.name ?? '—'}</TableCell>
            <TableCell>{row.tournament?.name ?? '—'}</TableCell>
            <TableCell>{row.event?.name ?? '—'}</TableCell>
            <TableCell>{medal ? t(medal) : '—'}</TableCell>
            <TableCell className="text-sm">{awards || '—'}</TableCell>
            <TableCell className="text-right tabular-nums">
                {row.scoring.version ? `v${row.scoring.version}` : '—'}
            </TableCell>
            <TableCell className="text-right tabular-nums">
                {row.scoring.total_points}
            </TableCell>
        </TableRow>
    );
}

/** The results behind a number of the report, grouped by game level. */
export function DrilldownTable({ rows }: { rows: DrilldownRow[] }) {
    const { t } = useTranslation();

    return (
        <div className="overflow-hidden rounded-lg border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <SerialHead />
                        <TableHead>{t('Member')}</TableHead>
                        <TableHead>{t('Session')}</TableHead>
                        <TableHead>{t('Sport')}</TableHead>
                        <TableHead>{t('Tournament')}</TableHead>
                        <TableHead>{t('Event')}</TableHead>
                        <TableHead>{t('Medal')}</TableHead>
                        <TableHead>{t('Awards')}</TableHead>
                        <TableHead className="text-right">
                            {t('Version')}
                        </TableHead>
                        <TableHead className="text-right">
                            {t('Points')}
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {rows.length === 0 && (
                        <TableRow>
                            <TableCell
                                colSpan={10}
                                className="py-8 text-center text-muted-foreground"
                            >
                                {t('No records found')}
                            </TableCell>
                        </TableRow>
                    )}

                    {levelGroups(rows, t).map((group) => (
                        <Fragment key={group.key}>
                            <TableRow className="bg-muted/50 hover:bg-muted/50">
                                <TableCell colSpan={9} className="font-medium">
                                    {group.label}
                                </TableCell>
                                <TableCell className="text-right font-semibold tabular-nums">
                                    {group.points}
                                </TableCell>
                            </TableRow>
                            {group.rows.map((row, index) => (
                                <ResultRow
                                    key={row.participation_id}
                                    row={row}
                                    number={index + 1}
                                />
                            ))}
                        </Fragment>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
