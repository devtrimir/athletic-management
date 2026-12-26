import { Link } from '@inertiajs/react';
import { show as showTournament } from '@/actions/App/Http/Controllers/TournamentController';
import {
    ListingCell,
    SelectionRowCheckbox,
} from '@/components/data-table/table-primitives';
import { Badge } from '@/components/ui/badge';
import { TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate, formatDateRange } from '@/lib/dates';
import { tournamentStatus } from '../tournament-status';
import { TournamentRowActions } from './tournament-row-actions';
import { tournamentSports } from './types';
import type { ListedTournament } from './types';

export function TournamentRow({
    tournament,
    serial,
    isSelected,
    onToggle,
    onQuickOverview,
}: {
    tournament: ListedTournament;
    serial: number;
    isSelected: boolean;
    onToggle: () => void;
    onQuickOverview: () => void;
}) {
    const { t } = useTranslation();
    const { id, name, tier, venue, date_from, date_to } = tournament;

    return (
        <TableRow>
            <ListingCell column="select">
                <SelectionRowCheckbox
                    checked={isSelected}
                    onCheckedChange={onToggle}
                    label={t('Select row')}
                />
            </ListingCell>
            <ListingCell
                column="sno"
                className="text-muted-foreground tabular-nums"
            >
                {serial}
            </ListingCell>
            <ListingCell column="name">
                <Link
                    href={showTournament.url(id)}
                    className="font-medium hover:underline"
                >
                    {name}
                </Link>
            </ListingCell>
            <ListingCell column="session">
                {tournament.session?.name ?? <Dash />}
            </ListingCell>
            <ListingCell column="tier">
                {tier ? (
                    <Badge
                        variant="secondary"
                        className="border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                    >
                        {tier.label}
                    </Badge>
                ) : (
                    <Dash />
                )}
            </ListingCell>
            <ListingCell column="sport">
                <SportBadges tournament={tournament} />
            </ListingCell>
            <ListingCell column="venue">{venue ?? <Dash />}</ListingCell>
            <ListingCell column="date" className="whitespace-nowrap">
                {formatDateRange(date_from, date_to)}
            </ListingCell>
            <ListingCell column="status">
                <Badge variant="outline">
                    {tournamentStatus(tournament, t)}
                </Badge>
            </ListingCell>
            <ListingCell column="events" className="tabular-nums">
                {tournament.events_count}
            </ListingCell>
            <ListingCell column="teams" className="tabular-nums">
                {tournament.teams_count}
            </ListingCell>
            <ListingCell column="participants" className="tabular-nums">
                {tournament.participants_count}
            </ListingCell>
            <ListingCell
                column="gold"
                className="font-medium text-amber-700 tabular-nums dark:text-amber-300"
            >
                {tournament.gold_medals_count}
            </ListingCell>
            <ListingCell
                column="silver"
                className="font-medium text-slate-600 tabular-nums dark:text-slate-300"
            >
                {tournament.silver_medals_count}
            </ListingCell>
            <ListingCell
                column="bronze"
                className="font-medium text-orange-700 tabular-nums dark:text-orange-300"
            >
                {tournament.bronze_medals_count}
            </ListingCell>
            <ListingCell
                column="merit"
                className="font-medium text-emerald-700 tabular-nums dark:text-emerald-300"
            >
                {tournament.merit_medals_count}
            </ListingCell>
            <ListingCell column="medals" className="font-semibold tabular-nums">
                {tournament.medals_count}
            </ListingCell>
            <ListingCell column="created" className="text-muted-foreground">
                {formatDate(tournament.created_at)}
            </ListingCell>
            <ListingCell column="actions">
                <TournamentRowActions
                    tournamentId={id}
                    onQuickOverview={onQuickOverview}
                />
            </ListingCell>
        </TableRow>
    );
}

function Dash() {
    return <span className="text-muted-foreground">—</span>;
}

function SportBadges({ tournament }: { tournament: ListedTournament }) {
    const sports = tournamentSports(tournament);

    if (sports.length === 0) {
        return <Dash />;
    }

    return (
        <div className="flex flex-wrap justify-center gap-1">
            {sports.map(({ id, name }) => (
                <Badge key={id} variant="outline" className="font-normal">
                    {name}
                </Badge>
            ))}
        </div>
    );
}
