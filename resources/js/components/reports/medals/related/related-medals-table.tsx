import {
    SerialCell,
    SerialHead,
} from '@/components/data-table/table-primitives';
import { MedalBadge } from '@/components/shared/medal-badge';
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
import type { RankOption } from '@/lib/ranks';
import { resolveRankLabel } from '@/lib/ranks';
import type { MedalRow } from '../types';

type Props = {
    rows: MedalRow[];
    ranks: RankOption[];
    locale: string;
};

const COLUMNS = [
    { heading: 'Medal', className: 'w-28' },
    { heading: 'Athlete', className: 'min-w-52' },
    { heading: 'PNO', className: 'w-20' },
    { heading: 'Rank', className: 'w-20' },
    { heading: 'Posting', className: 'min-w-40' },
    { heading: 'Sport', className: 'min-w-36' },
    { heading: 'Event', className: 'min-w-44' },
    { heading: 'Tournament', className: 'min-w-52' },
    { heading: 'Session', className: 'min-w-32' },
    { heading: 'Position', className: 'w-20 text-center' },
];

export function RelatedMedalsTable({ rows, ranks, locale }: Props) {
    const { t } = useTranslation();

    return (
        <div className="overflow-x-auto rounded-lg border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <SerialHead />
                        {COLUMNS.map((column) => (
                            <TableHead
                                key={column.heading}
                                className={column.className}
                            >
                                {t(column.heading)}
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {rows.map((row, index) => (
                        // The members of a team share the id of their medal.
                        <TableRow key={`${row.id}-${row.member.id}`}>
                            <SerialCell number={index + 1} />
                            <TableCell>
                                <MedalBadge medal={row.medal_type} />
                            </TableCell>
                            <TableCell className="font-medium">
                                {row.member.full_name}
                            </TableCell>
                            <TableCell className="text-xs">
                                {row.member.pno ?? '—'}
                            </TableCell>
                            <TableCell>
                                {resolveRankLabel(
                                    row.member.rank,
                                    ranks,
                                    locale,
                                ) || '—'}
                            </TableCell>
                            <TableCell>{row.member.unit_name ?? '—'}</TableCell>
                            <TableCell>{row.sport.name}</TableCell>
                            <TableCell>
                                <div>{row.event.name}</div>
                                {row.event.discipline && (
                                    <div className="text-xs text-muted-foreground">
                                        {row.event.discipline}
                                    </div>
                                )}
                            </TableCell>
                            <TableCell>
                                <div className="truncate">
                                    {row.tournament.name}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                    {formatDate(row.tournament.date_from)}
                                </div>
                            </TableCell>
                            <TableCell>{row.session_name ?? '—'}</TableCell>
                            <TableCell className="text-center">
                                {row.position ?? '—'}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
