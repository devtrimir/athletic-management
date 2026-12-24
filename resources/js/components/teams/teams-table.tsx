import { Link } from '@inertiajs/react';
import {
    Download,
    Eye,
    Info,
    MapPin,
    Printer,
    ShieldCheck,
    UserCheck,
    Users,
} from 'lucide-react';
import { ListingTable } from '@/components/data-table/listing-layout';
import {
    SelectionHeaderCheckbox,
    SelectionRowCheckbox,
    listingCellClass,
    listingHeadCellClass,
    stickyLeftBodyCellClass,
    stickyLeftHeadCellClass,
    stickyRightBodyCellClass,
    stickyRightHeadCellClass,
} from '@/components/data-table/table-primitives';
import type {
    PaginatedTeams,
    Team,
} from '@/components/teams/team-listing-types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { playerCategoryLabel } from '@/lib/player-category';
import { cn } from '@/lib/utils';

/** Left offsets (px) of the pinned select / S.No / Team columns. */
const STICKY_LEFT = { select: 0, sno: 36, team: 80 };

type RowActions = {
    onQuickView: (teamId: number) => void;
    onOpenIncharge: (team: Team) => void;
    onPrint: (team: Team) => void;
    showUrl: (team: Team) => string;
    exportUrl: (team: Team) => string;
};

export function TeamsTable({
    teams,
    hasActiveFilters,
    selectedIds,
    onToggleRow,
    onTogglePage,
    ...actions
}: {
    teams: PaginatedTeams;
    hasActiveFilters: boolean;
    selectedIds: Set<number>;
    onToggleRow: (teamId: number) => void;
    onTogglePage: () => void;
} & RowActions) {
    const { t } = useTranslation();
    const selectedCount = teams.data.filter((team) =>
        selectedIds.has(team.id),
    ).length;
    const allSelected =
        selectedCount > 0 && selectedCount === teams.data.length;

    return (
        <ListingTable minWidth={1400}>
            <colgroup>
                <col className="w-9" />
                <col className="w-11" />
                <col />
                <col className="w-[13%]" />
                <col className="w-[18%]" />
                <col className="w-[31%]" />
                <col className="w-[130px]" />
                <col className="w-[152px]" />
            </colgroup>
            <TableHeader className="sticky top-0 z-20">
                <TableRow className="hover:bg-transparent">
                    <TableHead
                        style={{ left: STICKY_LEFT.select }}
                        className={cn(
                            listingHeadCellClass,
                            stickyLeftHeadCellClass,
                        )}
                    >
                        <SelectionHeaderCheckbox
                            checked={allSelected}
                            indeterminate={!allSelected && selectedCount > 0}
                            onCheckedChange={onTogglePage}
                            label={t('Select all on page')}
                        />
                    </TableHead>
                    <TableHead
                        style={{ left: STICKY_LEFT.sno }}
                        className={cn(
                            listingHeadCellClass,
                            stickyLeftHeadCellClass,
                            'text-center',
                        )}
                    >
                        {t('S.No.')}
                    </TableHead>
                    <TableHead
                        style={{ left: STICKY_LEFT.team }}
                        className={cn(
                            listingHeadCellClass,
                            stickyLeftHeadCellClass,
                        )}
                    >
                        {t('Team')}
                    </TableHead>
                    <TableHead className={listingHeadCellClass}>
                        {t('Location')}
                    </TableHead>
                    <TableHead className={listingHeadCellClass}>
                        {t('Team Prabhari')}
                    </TableHead>
                    <TableHead className={listingHeadCellClass}>
                        {t('Players')}
                    </TableHead>
                    <TableHead className={listingHeadCellClass}>
                        {t('Staff')}
                    </TableHead>
                    <TableHead
                        className={cn(
                            listingHeadCellClass,
                            stickyRightHeadCellClass,
                            'text-right',
                        )}
                    >
                        {t('Actions')}
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {teams.data.length === 0 && (
                    <TableRow>
                        <TableCell
                            colSpan={8}
                            className="py-12 text-center text-muted-foreground"
                        >
                            {hasActiveFilters
                                ? t('No teams match your filters.')
                                : t('No teams yet.')}
                        </TableCell>
                    </TableRow>
                )}
                {teams.data.map((team, index) => (
                    <TableRow
                        key={team.id}
                        data-state={
                            selectedIds.has(team.id) ? 'selected' : undefined
                        }
                        className="cursor-pointer hover:bg-muted/30 data-[state=selected]:bg-primary/5"
                        onClick={() => actions.onQuickView(team.id)}
                    >
                        <TableCell
                            style={{ left: STICKY_LEFT.select }}
                            className={cn(
                                listingCellClass,
                                stickyLeftBodyCellClass,
                            )}
                        >
                            <SelectionRowCheckbox
                                checked={selectedIds.has(team.id)}
                                onCheckedChange={() => onToggleRow(team.id)}
                                label={t('Select row')}
                            />
                        </TableCell>
                        <TableCell
                            style={{ left: STICKY_LEFT.sno }}
                            className={cn(
                                listingCellClass,
                                stickyLeftBodyCellClass,
                                'text-center font-mono text-muted-foreground tabular-nums',
                            )}
                        >
                            {(teams.from ?? 1) + index}
                        </TableCell>
                        <TableCell
                            style={{ left: STICKY_LEFT.team }}
                            className={cn(
                                listingCellClass,
                                stickyLeftBodyCellClass,
                                'font-medium',
                            )}
                        >
                            {team.name}
                        </TableCell>
                        <TableCell className={listingCellClass}>
                            <LocationCell team={team} />
                        </TableCell>
                        <TableCell className={listingCellClass}>
                            <InchargeCell
                                team={team}
                                onOpen={() => actions.onOpenIncharge(team)}
                            />
                        </TableCell>
                        <TableCell className={listingCellClass}>
                            <PlayersCell team={team} />
                        </TableCell>
                        <TableCell className={listingCellClass}>
                            <StaffCell team={team} />
                        </TableCell>
                        <TableCell
                            className={cn(
                                listingCellClass,
                                stickyRightBodyCellClass,
                            )}
                        >
                            <ActionsCell team={team} {...actions} />
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </ListingTable>
    );
}

function postingPrimary(team: Team): string | null {
    const posting = team.location_type === 'unit' ? team.unit : team.district;

    return posting?.name ?? team.location_label;
}

function postingSecondary(team: Team): string | null {
    return team.location_type === 'unit' ? (team.district?.name ?? null) : null;
}

function LocationCell({ team }: { team: Team }) {
    const { t } = useTranslation();

    return (
        <div className="space-y-1.5">
            <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 text-emerald-600 dark:text-emerald-300" />
                <div>
                    <div className="font-medium">{postingPrimary(team)}</div>
                    {postingSecondary(team) && (
                        <div className="text-xs text-muted-foreground">
                            {t('District')}: {postingSecondary(team)}
                        </div>
                    )}
                </div>
            </div>
            <Badge
                variant="secondary"
                className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
            >
                {team.location_type === 'unit' ? t('Unit') : t('District')}
            </Badge>
        </div>
    );
}

function InchargeCell({ team, onOpen }: { team: Team; onOpen: () => void }) {
    const { t } = useTranslation();
    const assignment = team.current_incharge_assignment;
    const name = assignment?.full_name ?? team.in_charge;

    return name ? (
        <Button
            type="button"
            variant="ghost"
            className="h-auto max-w-full justify-start rounded-md px-2 py-1 text-left whitespace-normal hover:bg-indigo-500/10"
            onClick={(event) => {
                event.stopPropagation();
                onOpen();
            }}
        >
            <div className="flex items-start gap-2">
                <UserCheck className="mt-0.5 h-4 w-4 text-indigo-600 dark:text-indigo-300" />
                <div>
                    <div className="font-medium">{name}</div>
                    <div className="text-xs text-muted-foreground">
                        {assignment?.designation ??
                            assignment?.rank ??
                            t('View incharge details')}
                    </div>
                    <div className="text-xs text-muted-foreground">
                        {assignment?.pno
                            ? `${t('PNO')}: ${assignment?.pno}`
                            : ''}
                    </div>
                    <div className="text-xs break-all text-muted-foreground">
                        {assignment?.email
                            ? `${t('Email')}: ${assignment.email}`
                            : ''}
                    </div>
                </div>
            </div>
        </Button>
    ) : (
        <span className="inline-flex items-center rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
            {t('Unassigned')}
        </span>
    );
}

function PlayersCell({ team }: { team: Team }) {
    const { t } = useTranslation();

    return (
        <div className="space-y-1.5">
            <div className="flex flex-wrap gap-1">
                <span className="inline-flex items-center gap-1 rounded-sm border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700 tabular-nums dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                    <Users className="h-3.5 w-3.5" />
                    {t('Total')}: {team.players_count}
                </span>
                {team.removed_players_count > 0 && (
                    <span className="inline-flex items-center rounded-sm border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 tabular-nums dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300">
                        {t('Removed')}: {team.removed_players_count}
                    </span>
                )}
            </div>
            <div className="grid grid-cols-1 gap-1 text-xs sm:grid-cols-2">
                <div className="rounded-sm border border-blue-200 bg-blue-50 px-2 py-1 text-blue-800 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-200">
                    <div className="font-semibold tabular-nums">
                        {t('Men')}: {team.men_players_count}
                    </div>
                    <div className="text-[11px] text-blue-700/80 tabular-nums dark:text-blue-200/80">
                        {playerCategoryLabel('GD', t)}:{' '}
                        {team.men_gd_players_count} / {t('Sports Quota')}:{' '}
                        {team.men_non_gd_players_count}
                    </div>
                </div>
                <div className="rounded-sm border border-rose-200 bg-rose-50 px-2 py-1 text-rose-800 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200">
                    <div className="font-semibold tabular-nums">
                        {t('Women')}: {team.women_players_count}
                    </div>
                    <div className="text-[11px] text-rose-700/80 tabular-nums dark:text-rose-200/80">
                        {playerCategoryLabel('GD', t)}:{' '}
                        {team.women_gd_players_count} / {t('Sports Quota')}:{' '}
                        {team.women_non_gd_players_count}
                    </div>
                </div>
            </div>
        </div>
    );
}

function StaffCell({ team }: { team: Team }) {
    const { t } = useTranslation();

    return (
        <div className="flex flex-wrap gap-1">
            <span className="inline-flex items-center gap-1 rounded-sm border border-violet-200 bg-violet-50 px-2 py-0.5 text-xs font-medium text-violet-700 tabular-nums dark:border-violet-900 dark:bg-violet-950 dark:text-violet-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                {t('Coaches')}: {team.coaches_count}
            </span>
            <span className="inline-flex items-center rounded-sm border border-orange-200 bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-700 tabular-nums dark:border-orange-900 dark:bg-orange-950 dark:text-orange-300">
                {t('Captains')}: {team.captains_count}
            </span>
            <span className="inline-flex items-center rounded-sm border border-teal-200 bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-700 tabular-nums dark:border-teal-900 dark:bg-teal-950 dark:text-teal-300">
                {t('Reserves')}: {team.reserves_count}
            </span>
        </div>
    );
}

function ActionsCell({
    team,
    onQuickView,
    onPrint,
    showUrl,
    exportUrl,
}: { team: Team } & RowActions) {
    const { t } = useTranslation();

    return (
        <div className="flex items-center justify-end">
            <Button
                variant="ghost"
                size="icon"
                title={t('Quick info')}
                onClick={(e) => {
                    e.stopPropagation();
                    onQuickView(team.id);
                }}
            >
                <Info className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" title={t('View')} asChild>
                <Link
                    href={showUrl(team)}
                    onClick={(event) => event.stopPropagation()}
                >
                    <Eye className="h-4 w-4" />
                </Link>
            </Button>
            <Button
                variant="ghost"
                size="icon"
                title={t('Print')}
                onClick={(event) => {
                    event.stopPropagation();
                    onPrint(team);
                }}
            >
                <Printer className="h-4 w-4" />
            </Button>
            <Button
                variant="ghost"
                size="icon"
                title={t('Export Excel')}
                asChild
            >
                <a
                    href={exportUrl(team)}
                    onClick={(event) => event.stopPropagation()}
                >
                    <Download className="h-4 w-4" />
                </a>
            </Button>
        </div>
    );
}
