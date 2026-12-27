import { MedalBadge } from '@/components/shared/medal-badge';
import { Badge } from '@/components/ui/badge';
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import type { ExpandedRows } from '@/hooks/use-expanded-rows';
import { useTranslation } from '@/hooks/use-translation';
import { formatDateRange } from '@/lib/dates';
import { MEDAL_TYPES } from '@/lib/medals';
import { PlayerTable } from './player-table';
import { CompactTable, ExpandCell, NestedRow } from './table-parts';
import type { CoachAchievementGroup } from './types';

const COLUMN_COUNT = 7;

function EventCell({ event }: { event: CoachAchievementGroup['event'] }) {
    const details = [event.discipline, event.weight_category].filter(Boolean);

    return (
        <TableCell>
            <div className="max-w-[14rem] space-y-1">
                <div className="font-medium">{event.name}</div>
                {details.length > 0 && (
                    <p className="text-xs text-muted-foreground">
                        {details.join(' · ')}
                    </p>
                )}
            </div>
        </TableCell>
    );
}

function EventRow({
    group,
    number,
    expanded,
    onToggle,
}: {
    group: CoachAchievementGroup;
    number: number;
    expanded: boolean;
    onToggle: () => void;
}) {
    const { t } = useTranslation();
    const { event, tournament, players, medal_counts: medalCounts } = group;

    return (
        <>
            <TableRow className="cursor-pointer align-top" onClick={onToggle}>
                <ExpandCell expanded={expanded} number={number} />
                <EventCell event={event} />
                <TableCell>
                    {formatDateRange(
                        tournament.date_from,
                        tournament.date_to,
                        ' - ',
                        t('No date'),
                    )}
                </TableCell>
                <TableCell>
                    {event.gender_class ? t(event.gender_class) : '—'}
                </TableCell>
                <TableCell>
                    <Badge variant="secondary">
                        {event.event_type === 'team'
                            ? t('Team')
                            : t('Individual')}
                    </Badge>
                </TableCell>
                <TableCell>
                    <div className="flex flex-wrap gap-1.5">
                        {MEDAL_TYPES.filter(
                            (medal) => medalCounts[medal] > 0,
                        ).map((medal) => (
                            <MedalBadge key={medal} medal={medal}>
                                {t(medal)}: {medalCounts[medal]}
                            </MedalBadge>
                        ))}
                    </div>
                </TableCell>
                <TableCell className="text-right">{players.length}</TableCell>
            </TableRow>
            {expanded && (
                <NestedRow columnCount={COLUMN_COUNT}>
                    <PlayerTable group={group} />
                </NestedRow>
            )}
        </>
    );
}

export function EventTable({
    events,
    expandedRows,
}: {
    events: CoachAchievementGroup[];
    expandedRows: ExpandedRows;
}) {
    const { t } = useTranslation();

    return (
        <CompactTable>
            <TableHeader>
                <TableRow>
                    <TableHead>{t('S.No.')}</TableHead>
                    <TableHead>{t('Event')}</TableHead>
                    <TableHead>{t('Date')}</TableHead>
                    <TableHead>{t('Gender')}</TableHead>
                    <TableHead>{t('Event type')}</TableHead>
                    <TableHead>{t('Medals')}</TableHead>
                    <TableHead className="text-right">{t('Players')}</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {events.map((group, index) => (
                    <EventRow
                        key={group.id}
                        group={group}
                        number={index + 1}
                        expanded={expandedRows.isExpanded(group.id)}
                        onToggle={() => expandedRows.toggle(group.id)}
                    />
                ))}
            </TableBody>
        </CompactTable>
    );
}
