import {
    Deferred,
    Head,
    Link,
    setLayoutProps,
    usePage,
} from '@inertiajs/react';
import {
    ArrowLeft,
    Camera,
    GraduationCap,
    Images,
    List,
    Pencil,
    Plus,
    Trash2,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { index as tournamentsIndex } from '@/actions/App/Http/Controllers/TournamentController';
import { events as tournamentEvents } from '@/actions/App/Http/Controllers/TournamentProfileTabController';
import { DeleteEventDialog } from '@/components/events/delete-event-dialog';
import { EditEventDialog } from '@/components/events/form/edit-event-dialog';
import type { EventVariant, NamedItem } from '@/components/events/form/types';
import { AddParticipantsDialog } from '@/components/events/show/add-participants/add-participants-dialog';
import { EditParticipantDialog } from '@/components/events/show/edit-participant-dialog';
import { RemoveParticipantDialog } from '@/components/events/show/remove-participant-dialog';
import type { RemovalTarget } from '@/components/events/show/remove-participant-dialog';
import type {
    CandidateTeam,
    EventDetails,
    ParticipantFilterOptions,
    ParticipationRow,
    PlayerSportProfile,
} from '@/components/events/show/types';
import Heading from '@/components/heading';
import { ParticipationMediaSheet } from '@/components/members/media/participation-media-sheet';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { eventGenderLabel } from '@/lib/events';
import { cn } from '@/lib/utils';

const MEDAL_CLASSES: Record<string, string> = {
    GOLD: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    SILVER: 'bg-gray-100 text-gray-700 border-gray-200',
    BRONZE: 'bg-orange-100 text-orange-700 border-orange-200',
    MERIT: 'bg-blue-100 text-blue-700 border-blue-200',
};

// ---------------------------------------------------------------------------
// Medal Badge
// ---------------------------------------------------------------------------

function MedalBadge({ medal }: { medal: string | null }) {
    const { t } = useTranslation();

    if (!medal) {
        return <span className="text-xs text-muted-foreground">—</span>;
    }

    return (
        <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${MEDAL_CLASSES[medal] ?? ''}`}
        >
            {t(medal)}
        </span>
    );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function normalizeTeamParticipationPlayers(participation: ParticipationRow): {
    id: number;
    full_name: string;
    pno: string | null;
    photo_path: string | null;
    is_coach?: boolean;
    coach_id?: number | null;
    sport_profile: PlayerSportProfile | null;
}[] {
    if (participation.lineup_members.length > 0) {
        return participation.lineup_members;
    }

    if (!participation.member) {
        return [];
    }

    return [
        {
            id: participation.member.id,
            full_name: participation.member.full_name,
            pno: participation.member.pno,
            photo_path: participation.member.photo_path,
            is_coach: participation.member.is_coach,
            coach_id: participation.member.coach_id,
            sport_profile: participation.member.sport_profile,
        },
    ];
}

function playerSportProfileText(
    profile: PlayerSportProfile | null,
    t: (key: string) => string,
): string {
    if (!profile) {
        return '';
    }

    return [
        profile.sport_event
            ? `${t('Event / discipline')}: ${profile.sport_event}`
            : null,
        profile.role ? `${t('Role')}: ${profile.role}` : null,
        profile.position ? `${t('Position')}: ${profile.position}` : null,
    ]
        .filter(Boolean)
        .join(' · ');
}

function resolveDisplayPlayerName(row: TeamPlayerTableRow): string {
    const rawPlayerName = row.playerName?.trim();

    if (rawPlayerName) {
        return rawPlayerName;
    }

    const nameFromParticipation =
        row.resultParticipation.member?.full_name?.trim();

    if (nameFromParticipation) {
        return nameFromParticipation;
    }

    return '—';
}

function teamParticipationPlayerCount(participation: ParticipationRow): number {
    return participation.lineup_members.length > 0
        ? participation.lineup_members.length
        : participation.member
          ? 1
          : 0;
}

type TeamPlayerTableRow = {
    rowId: string;
    participation: ParticipationRow;
    resultParticipation: ParticipationRow;
    playerId: number;
    playerName: string;
    playerPno: string | null;
    playerPhotoPath: string | null;
    playerSportProfile: PlayerSportProfile | null;
    isCoach?: boolean;
    coachId?: number | null;
    teamPlayerCount: number;
    isFirstPlayerInTeam: boolean;
};

function buildTeamDisplayRows(
    participations: ParticipationRow[],
): TeamPlayerTableRow[] {
    const groups = new Map<
        string,
        {
            resultParticipation: ParticipationRow;
            rows: Omit<
                TeamPlayerTableRow,
                'teamPlayerCount' | 'isFirstPlayerInTeam'
            >[];
        }
    >();

    for (const participation of participations) {
        const players = normalizeTeamParticipationPlayers(participation);
        const groupKey = participation.team?.id
            ? `team:${participation.team.id}`
            : 'event:legacy-team';
        const group = groups.get(groupKey) ?? {
            resultParticipation: participation,
            rows: [],
        };

        players.forEach((player, idx) => {
            group.rows.push({
                rowId: `${participation.id}-${player.id}-${idx}`,
                participation,
                resultParticipation: group.resultParticipation,
                playerId: player.id,
                playerName: player.full_name,
                playerPno: player.pno,
                playerPhotoPath: player.photo_path,
                playerSportProfile: player.sport_profile,
                isCoach: player.is_coach,
                coachId: player.coach_id,
            });
        });

        groups.set(groupKey, group);
    }

    return Array.from(groups.values()).flatMap((group) =>
        group.rows.map((row, idx) => ({
            ...row,
            teamPlayerCount: group.rows.length,
            isFirstPlayerInTeam: idx === 0,
        })),
    );
}

function buildIndividualDisplayRows(
    participations: ParticipationRow[],
): TeamPlayerTableRow[] {
    const rows: TeamPlayerTableRow[] = [];

    for (const participation of participations) {
        if (!participation.member) {
            continue;
        }

        rows.push({
            rowId: `${participation.id}-${participation.member.id}`,
            participation,
            resultParticipation: participation,
            playerId: participation.member.id,
            playerName: participation.member.full_name,
            playerPno: participation.member.pno,
            playerPhotoPath: participation.member.photo_path,
            playerSportProfile: participation.member.sport_profile,
            isCoach: participation.member.is_coach,
            coachId: participation.member.coach_id,
            teamPlayerCount: 1,
            isFirstPlayerInTeam: true,
        });
    }

    return rows;
}

// ---------------------------------------------------------------------------
// Participants list (deferred child)
// ---------------------------------------------------------------------------

function ParticipantsList({
    participations,
    tournament,
    event,
    canUpload,
    canDelete,
}: {
    participations: ParticipationRow[];
    tournament: NamedItem;
    event: EventDetails;
    canUpload: boolean;
    canDelete: boolean;
}) {
    const { t } = useTranslation();
    const [editingParticipation, setEditingParticipation] =
        useState<ParticipationRow | null>(null);
    const [removalTarget, setRemovalTarget] = useState<RemovalTarget | null>(
        null,
    );
    const [mediaParticipation, setMediaParticipation] =
        useState<ParticipationRow | null>(null);
    const [roleFilter, setRoleFilter] = useState<'all' | 'players' | 'coaches'>(
        'all',
    );

    if (participations.length === 0) {
        return (
            <p className="py-8 text-center text-sm text-muted-foreground">
                {t('No participants yet.')}
            </p>
        );
    }

    const displayRows =
        event.event_type === 'team'
            ? buildTeamDisplayRows(participations)
            : buildIndividualDisplayRows(participations);

    const coachRowsCount = displayRows.filter((r) => r.isCoach).length;
    const playerRowsCount = displayRows.length - coachRowsCount;

    const filteredDisplayRows = displayRows.filter((row) => {
        if (roleFilter === 'players') {
            return !row.isCoach;
        }

        if (roleFilter === 'coaches') {
            return Boolean(row.isCoach);
        }

        return true;
    });

    const teamCountsInFilter = new Map<string, number>();

    for (const row of filteredDisplayRows) {
        const teamKey = row.participation.team?.id
            ? `team:${row.participation.team.id}`
            : `participation:${row.participation.id}`;
        teamCountsInFilter.set(
            teamKey,
            (teamCountsInFilter.get(teamKey) ?? 0) + 1,
        );
    }

    const seenTeamsInFilter = new Set<string>();
    const alignedDisplayRows = filteredDisplayRows.map((row) => {
        if (event.event_type !== 'team') {
            return row;
        }

        const teamKey = row.participation.team?.id
            ? `team:${row.participation.team.id}`
            : `participation:${row.participation.id}`;
        const isFirst = !seenTeamsInFilter.has(teamKey);
        seenTeamsInFilter.add(teamKey);

        return {
            ...row,
            isFirstPlayerInTeam: isFirst,
            teamPlayerCount: teamCountsInFilter.get(teamKey) ?? 1,
        };
    });

    return (
        <>
            {coachRowsCount > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pb-3">
                    <span className="mr-1 text-xs font-medium text-muted-foreground">
                        {t('Filter')}:
                    </span>
                    <Button
                        type="button"
                        variant={roleFilter === 'all' ? 'secondary' : 'ghost'}
                        size="sm"
                        className="h-7 px-2.5 text-xs font-medium"
                        onClick={() => setRoleFilter('all')}
                    >
                        {t('All')} ({displayRows.length})
                    </Button>
                    <Button
                        type="button"
                        variant={
                            roleFilter === 'players' ? 'secondary' : 'ghost'
                        }
                        size="sm"
                        className="h-7 px-2.5 text-xs font-medium"
                        onClick={() => setRoleFilter('players')}
                    >
                        <Users className="mr-1 h-3 w-3" />
                        {t('Athletes')} ({playerRowsCount})
                    </Button>
                    <Button
                        type="button"
                        variant={
                            roleFilter === 'coaches' ? 'secondary' : 'ghost'
                        }
                        size="sm"
                        className={cn(
                            'h-7 px-2.5 text-xs font-medium',
                            roleFilter === 'coaches'
                                ? 'border border-amber-400 bg-amber-100 text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200'
                                : 'text-amber-800 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-950/40',
                        )}
                        onClick={() => setRoleFilter('coaches')}
                    >
                        <GraduationCap className="mr-1 h-3.5 w-3.5" />
                        {t('Coaches')} ({coachRowsCount})
                    </Button>
                </div>
            )}
            <div className="overflow-x-auto rounded-xl border border-slate-300 dark:border-slate-700">
                <Table>
                    <TableHeader>
                        <TableRow className="border-b border-slate-300 bg-slate-100 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900">
                            <TableHead className="w-12 border-r border-slate-300 text-center text-xs font-semibold tracking-wide text-slate-700 uppercase dark:border-slate-700 dark:text-slate-200">
                                {t('S.No.')}
                            </TableHead>
                            <TableHead className="min-w-56 border-r border-slate-300 text-xs font-semibold tracking-wide text-slate-700 uppercase dark:border-slate-700 dark:text-slate-200">
                                {t('Participant name')}
                            </TableHead>
                            <TableHead className="w-24 border-r border-slate-300 text-center text-xs font-semibold tracking-wide text-slate-700 uppercase dark:border-slate-700 dark:text-slate-200">
                                {t('Position')}
                            </TableHead>
                            <TableHead className="w-32 border-r border-slate-300 text-xs font-semibold tracking-wide text-slate-700 uppercase dark:border-slate-700 dark:text-slate-200">
                                {t('Medal')}
                            </TableHead>
                            <TableHead className="min-w-48 border-r border-slate-300 text-xs font-semibold tracking-wide text-slate-700 uppercase dark:border-slate-700 dark:text-slate-200">
                                {t('Remarks')}
                            </TableHead>
                            <TableHead className="w-28 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-200">
                                {t('Actions')}
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {alignedDisplayRows.map((row, idx) => {
                            const playerName = resolveDisplayPlayerName(row);
                            const isTeamEvent = event.event_type === 'team';
                            const editActionLabel = isTeamEvent
                                ? t('Edit medal')
                                : t('Edit participant');
                            const playerSportProfile = playerSportProfileText(
                                row.playerSportProfile,
                                t,
                            );

                            return (
                                <TableRow
                                    key={row.rowId}
                                    className="border-slate-200 dark:border-slate-800"
                                >
                                    <TableCell className="border-r border-slate-200 text-center text-xs text-muted-foreground tabular-nums dark:border-slate-800">
                                        {idx + 1}
                                    </TableCell>
                                    <TableCell className="border-r border-slate-200 py-2 dark:border-slate-800">
                                        <div className="flex items-start gap-2">
                                            {row.playerPhotoPath ? (
                                                <img
                                                    src={`/storage/${row.playerPhotoPath}`}
                                                    alt={playerName}
                                                    className="mt-0.5 h-8 w-8 rounded-full border object-cover"
                                                />
                                            ) : (
                                                <span className="mt-0.5 inline-flex h-8 w-8 items-center justify-center rounded-full border bg-slate-100 text-xs font-semibold text-slate-500">
                                                    {playerName
                                                        .slice(0, 1)
                                                        .toUpperCase()}
                                                </span>
                                            )}
                                            <div>
                                                <div className="flex items-center gap-1.5">
                                                    <span className="text-sm font-medium">
                                                        {playerName}
                                                    </span>
                                                    {row.isCoach && (
                                                        <Badge
                                                            variant="outline"
                                                            className="border-amber-300 bg-amber-50 text-[11px] font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                                                        >
                                                            <GraduationCap className="mr-1 inline h-3 w-3" />
                                                            {t('Coach')}
                                                        </Badge>
                                                    )}
                                                </div>
                                                {playerSportProfile ? (
                                                    <p className="max-w-80 text-xs text-muted-foreground">
                                                        {playerSportProfile}
                                                    </p>
                                                ) : null}
                                                {row.playerPno ? (
                                                    <p className="text-xs text-muted-foreground">
                                                        {t('PNO')}:{' '}
                                                        {row.playerPno}
                                                    </p>
                                                ) : null}
                                            </div>
                                        </div>
                                    </TableCell>
                                    {(!isTeamEvent ||
                                        row.isFirstPlayerInTeam) && (
                                        <>
                                            <TableCell
                                                rowSpan={
                                                    isTeamEvent
                                                        ? Math.max(
                                                              row.teamPlayerCount,
                                                              1,
                                                          )
                                                        : undefined
                                                }
                                                className="border-r border-slate-200 py-2 text-center tabular-nums dark:border-slate-800"
                                            >
                                                {row.resultParticipation
                                                    .position ?? (
                                                    <span className="text-muted-foreground">
                                                        —
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell
                                                rowSpan={
                                                    isTeamEvent
                                                        ? Math.max(
                                                              row.teamPlayerCount,
                                                              1,
                                                          )
                                                        : undefined
                                                }
                                                className="border-r border-slate-200 py-2 dark:border-slate-800"
                                            >
                                                <MedalBadge
                                                    medal={
                                                        row.resultParticipation
                                                            .achievement
                                                            ?.medal_type ?? null
                                                    }
                                                />
                                            </TableCell>
                                            <TableCell
                                                rowSpan={
                                                    isTeamEvent
                                                        ? Math.max(
                                                              row.teamPlayerCount,
                                                              1,
                                                          )
                                                        : undefined
                                                }
                                                className="max-w-[260px] border-r border-slate-200 py-2 text-sm text-muted-foreground dark:border-slate-800"
                                            >
                                                <span className="line-clamp-2">
                                                    {row.resultParticipation
                                                        .achievement?.remarks ||
                                                        '—'}
                                                </span>
                                            </TableCell>
                                        </>
                                    )}
                                    <TableCell className="py-2 text-right">
                                        <div className="flex items-center justify-end gap-1">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="relative h-8 w-8 text-muted-foreground hover:text-foreground"
                                                title={t('Photos')}
                                                onClick={() =>
                                                    setMediaParticipation(
                                                        row.participation,
                                                    )
                                                }
                                            >
                                                {canUpload || canDelete ? (
                                                    <Camera className="h-4 w-4" />
                                                ) : (
                                                    <Images className="h-4 w-4" />
                                                )}
                                                {row.participation
                                                    .media_files_count > 0 && (
                                                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-medium text-primary-foreground">
                                                        {row.participation
                                                            .media_files_count >
                                                        9
                                                            ? '9+'
                                                            : row.participation
                                                                  .media_files_count}
                                                    </span>
                                                )}
                                                <span className="sr-only">
                                                    {t('Photos')}
                                                </span>
                                            </Button>
                                            {(!isTeamEvent ||
                                                row.isFirstPlayerInTeam) && (
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8"
                                                    title={editActionLabel}
                                                    onClick={() =>
                                                        setEditingParticipation(
                                                            row.resultParticipation,
                                                        )
                                                    }
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                    <span className="sr-only">
                                                        {editActionLabel}
                                                    </span>
                                                </Button>
                                            )}
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-destructive hover:text-destructive"
                                                title={t('Remove participant')}
                                                onClick={() =>
                                                    setRemovalTarget({
                                                        participationId:
                                                            row.participation
                                                                .id,
                                                        player: isTeamEvent
                                                            ? {
                                                                  id: row.playerId,
                                                                  name: playerName,
                                                              }
                                                            : undefined,
                                                    })
                                                }
                                            >
                                                <Trash2 className="h-4 w-4" />
                                                <span className="sr-only">
                                                    {t('Remove participant')}
                                                </span>
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </div>

            {editingParticipation && (
                <EditParticipantDialog
                    participation={editingParticipation}
                    tournamentId={tournament.id}
                    event={event}
                    onClose={() => setEditingParticipation(null)}
                />
            )}
            <RemoveParticipantDialog
                target={removalTarget}
                tournamentId={tournament.id}
                eventId={event.id}
                onClose={() => setRemovalTarget(null)}
            />
            {mediaParticipation && (
                <ParticipationMediaSheet
                    participationId={mediaParticipation.id}
                    memberName={
                        mediaParticipation.member?.full_name ??
                        mediaParticipation.team?.name ??
                        ''
                    }
                    open={mediaParticipation !== null}
                    onOpenChange={(o) => {
                        if (!o) {
                            setMediaParticipation(null);
                        }
                    }}
                    canUpload={canUpload}
                    canDelete={canDelete}
                />
            )}
        </>
    );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function EventsShow({
    tournament,
    event,
    sports,
    eventVariants = [],
    participations,
    participantCandidates,
    participantFilterOptions = { levels: [] },
}: {
    tournament: NamedItem;
    event: EventDetails;
    sports: NamedItem[];
    eventVariants?: EventVariant[];
    participations?: ParticipationRow[];
    participantCandidates?: CandidateTeam[];
    participantFilterOptions?: ParticipantFilterOptions;
}) {
    const { t } = useTranslation();
    const page = usePage();
    const permissions = page.props.auth.permissions;
    const canUploadMedia = permissions.includes('media.upload');
    const canDeleteMedia = permissions.includes('media.delete');
    const [editEventOpen, setEditEventOpen] = useState(false);
    const [deleteEventOpen, setDeleteEventOpen] = useState(false);
    const [addParticipantOpen, setAddParticipantOpen] = useState(false);

    const currentQuery = Object.fromEntries(
        new URLSearchParams(page.url.split('?')[1] ?? ''),
    );
    const tournamentContextQuery = Object.fromEntries(
        Object.entries(currentQuery).filter(
            ([key]) =>
                key === 'filter[session_id]' ||
                key === 'filter[tier_id]' ||
                key === 'filter[date_from]' ||
                key === 'filter[date_to]',
        ),
    );
    const tournamentEventsUrl = tournamentEvents.url(tournament.id, {
        query: currentQuery,
    });

    setLayoutProps({
        breadcrumbs: [
            {
                title: t('Tournaments'),
                href: tournamentsIndex.url({ query: tournamentContextQuery }),
            },
            { title: tournament.name, href: tournamentEventsUrl },
            { title: event.name },
        ],
    });

    const normalizedParticipations = participations ?? [];

    const participantCount =
        normalizedParticipations.reduce(
            (total, participation) =>
                total +
                (event.event_type === 'team'
                    ? teamParticipationPlayerCount(participation)
                    : participation.member
                      ? 1
                      : 0),
            0,
        ) ?? 0;

    return (
        <>
            <Head title={event.name} />

            <div className="space-y-6">
                {/* Header */}
                <div className="rounded-xl border bg-card p-4 shadow-sm">
                    <div className="mb-4 flex flex-wrap items-center gap-2 border-b pb-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link
                                href={tournamentsIndex({
                                    query: tournamentContextQuery,
                                })}
                            >
                                <List className="mr-1.5 h-4 w-4" />
                                {t('All tournaments')}
                            </Link>
                        </Button>
                        <Button variant="ghost" size="sm" asChild>
                            <Link href={tournamentEventsUrl}>
                                <ArrowLeft className="mr-1.5 h-4 w-4" />
                                {t('Tournament events')}
                            </Link>
                        </Button>
                    </div>

                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-2">
                            <p className="text-sm font-medium text-muted-foreground">
                                {tournament.name}
                            </p>
                            <Heading variant="small" title={event.name} />
                            <div className="flex flex-wrap gap-2">
                                {event.sport && (
                                    <Badge variant="secondary">
                                        {event.sport.name}
                                    </Badge>
                                )}
                                <Badge variant="outline">
                                    {eventGenderLabel(event.gender_class, t)}
                                </Badge>
                                {event.discipline && (
                                    <Badge variant="outline">
                                        {event.discipline}
                                    </Badge>
                                )}
                                <Badge variant="outline">
                                    {event.event_type === 'team'
                                        ? t('Team event')
                                        : t('Individual event')}
                                </Badge>
                                {event.weight_category && (
                                    <Badge variant="outline">
                                        {event.weight_category}
                                    </Badge>
                                )}
                                {event.participants_required ? (
                                    <Badge variant="outline">
                                        {event.event_type === 'team'
                                            ? `${t('Players per team')}: ${event.participants_required}`
                                            : `${t('Participants')}: ${event.participants_required}`}
                                    </Badge>
                                ) : null}
                            </div>
                        </div>
                        <div className="flex shrink-0 gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={!event.can_update_structure}
                                title={
                                    event.can_update_structure
                                        ? t('Edit')
                                        : t(
                                              'Event cannot be edited after participants are added',
                                          )
                                }
                                onClick={() => setEditEventOpen(true)}
                            >
                                <Pencil className="mr-1.5 h-4 w-4" />
                                {t('Edit')}
                            </Button>
                            <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => setDeleteEventOpen(true)}
                            >
                                <Trash2 className="mr-1.5 h-4 w-4" />
                                {t('Delete')}
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Participants section */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-semibold">
                                {t('Participants')}
                            </h2>
                            {participations !== undefined && (
                                <p className="text-sm text-muted-foreground">
                                    {participantCount}{' '}
                                    {t(
                                        participantCount === 1
                                            ? 'participant'
                                            : 'participants',
                                    )}
                                </p>
                            )}
                        </div>
                        <Button
                            size="sm"
                            onClick={() => setAddParticipantOpen(true)}
                        >
                            <Plus className="mr-1.5 h-4 w-4" />
                            {t('Add participant')}
                        </Button>
                    </div>

                    <Deferred
                        data="participations"
                        fallback={
                            <Skeleton className="h-40 w-full rounded-xl" />
                        }
                    >
                        <ParticipantsList
                            participations={normalizedParticipations}
                            tournament={tournament}
                            event={event}
                            canUpload={canUploadMedia}
                            canDelete={canDeleteMedia}
                        />
                    </Deferred>
                </div>
            </div>

            {/* Dialogs */}
            <EditEventDialog
                open={editEventOpen}
                onOpenChange={setEditEventOpen}
                tournamentId={tournament.id}
                event={event}
                options={{ sports, eventVariants }}
                variantSetsEntryRules
            />
            <DeleteEventDialog
                tournamentId={tournament.id}
                eventId={deleteEventOpen ? event.id : null}
                onClose={() => setDeleteEventOpen(false)}
            />
            <AddParticipantsDialog
                open={addParticipantOpen}
                onClose={() => setAddParticipantOpen(false)}
                tournamentId={tournament.id}
                event={event}
                candidateTeams={participantCandidates}
                filterOptions={participantFilterOptions}
            />
        </>
    );
}
