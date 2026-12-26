import { ListingCell } from '@/components/data-table/table-primitives';
import { MedalBadge } from '@/components/shared/medal-badge';
import { Badge } from '@/components/ui/badge';
import { TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import type { RankOption } from '@/lib/ranks';
import { resolveRankLabel } from '@/lib/ranks';
import { cn } from '@/lib/utils';
import type { MedalRow } from '../types';
import type { MedalGroup } from './medal-groups';

/** Cells of a team's medal cover the rows of all its players. */
type SharedCellsProps = { row: MedalRow; rowSpan: number | undefined };

function MedalCells({
    row,
    rowSpan,
    serial,
}: SharedCellsProps & { serial: number }) {
    return (
        <>
            <ListingCell
                rowSpan={rowSpan}
                className="text-center font-mono text-xs text-muted-foreground"
            >
                {serial}
            </ListingCell>
            <ListingCell rowSpan={rowSpan}>
                <div className="flex flex-wrap items-center gap-1.5">
                    <MedalBadge medal={row.medal_type} />
                </div>
            </ListingCell>
        </>
    );
}

function AthleteCells({
    member,
    ranks,
    locale,
}: {
    member: MedalRow['member'];
    ranks: RankOption[];
    locale: string;
}) {
    return (
        <>
            <ListingCell>
                <div className="truncate font-medium">{member.full_name}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">
                    {member.pno ?? '—'}
                </div>
            </ListingCell>
            <ListingCell className="text-sm">
                {resolveRankLabel(member.rank, ranks, locale) || '—'}
            </ListingCell>
            <ListingCell className="text-sm">
                {member.unit_name ?? '—'}
            </ListingCell>
        </>
    );
}

function EventCells({
    row: { sport, event, tournament, session_name: sessionName },
    rowSpan,
    isTeam,
}: SharedCellsProps & { isTeam: boolean }) {
    const { t } = useTranslation();

    return (
        <>
            <ListingCell rowSpan={rowSpan}>
                <div className="truncate text-sm font-medium">{sport.name}</div>
            </ListingCell>
            <ListingCell rowSpan={rowSpan}>
                <div className="flex flex-wrap items-center gap-1.5 text-sm font-medium">
                    <span className="truncate">{event.name}</span>
                    {isTeam && (
                        <Badge variant="outline" className="text-[11px]">
                            {t('Team')}
                        </Badge>
                    )}
                </div>
                {event.weight_category && (
                    <div className="mt-0.5 truncate text-xs text-muted-foreground">
                        {event.weight_category}
                    </div>
                )}
            </ListingCell>
            <ListingCell rowSpan={rowSpan}>
                <div className="truncate text-sm font-medium">
                    {tournament.name}
                </div>
                {tournament.date_from && (
                    <div className="text-xs text-muted-foreground">
                        {formatDate(tournament.date_from)}
                    </div>
                )}
            </ListingCell>
            <ListingCell
                rowSpan={rowSpan}
                className="text-sm text-muted-foreground"
            >
                {sessionName ?? '—'}
            </ListingCell>
        </>
    );
}

/** One medal: a single row, or a row for each player of a team. */
export function MedalGroupRows({
    group: { rows, isTeam, serial },
    ranks,
    locale,
    onOpen,
}: {
    group: MedalGroup;
    ranks: RankOption[];
    locale: string;
    onOpen: (row: MedalRow) => void;
}) {
    const rowSpan = isTeam ? rows.length : undefined;

    return rows.map((row, index) => {
        const hasMedalCells = !isTeam || index === 0;

        return (
            <TableRow
                key={`${row.member.id}-${index}`}
                className={cn('cursor-pointer', isTeam && 'bg-muted/10')}
                onClick={() => onOpen(row)}
            >
                {hasMedalCells && (
                    <MedalCells row={row} rowSpan={rowSpan} serial={serial} />
                )}
                <AthleteCells
                    member={row.member}
                    ranks={ranks}
                    locale={locale}
                />
                {hasMedalCells && (
                    <EventCells row={row} rowSpan={rowSpan} isTeam={isTeam} />
                )}
            </TableRow>
        );
    });
}
