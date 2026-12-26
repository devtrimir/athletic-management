import { Check } from 'lucide-react';
import type { FilterOption } from '@/components/shared/filter-select';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslation } from '@/hooks/use-translation';
import type { CandidateTeam, ParticipantCandidate } from '../types';
import { CandidateCard } from './candidate-card';
import { isFilterActive } from './candidate-filter';
import { NoCandidates } from './no-candidates';
import { SelectedCandidates } from './selected-candidates';
import type { AddParticipants } from './use-add-participants';

/** The people who can be added, grouped by team. */
export function CandidateRoster({
    adding,
    levels,
    sportName,
    isLoading,
    hasTeams,
}: {
    adding: AddParticipants;
    levels: FilterOption[];
    sportName?: string;
    isLoading: boolean;
    hasTeams: boolean;
}) {
    return (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <div className="max-h-[calc(92vh-22rem)] min-h-0 overflow-y-auto">
                <RosterToolbar adding={adding} />
                <SelectedCandidates
                    candidates={adding.selected}
                    onRemove={adding.selection.remove}
                />
                {isLoading && <RosterSkeleton />}
                {!isLoading && adding.visibleTeams.length === 0 && (
                    <NoCandidates
                        sportName={sportName}
                        hasTeams={hasTeams}
                        hasCandidates={adding.everyone.length > 0}
                        onResetFilter={adding.resetFilter}
                    />
                )}
                <div>
                    {adding.visibleTeams.map((team) => (
                        <TeamCandidates
                            key={team.id}
                            team={team}
                            levels={levels}
                            selection={adding.selection}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}

function RosterToolbar({ adding }: { adding: AddParticipants }) {
    const { t } = useTranslation();
    const { isTeamEvent, visible, selection } = adding;
    const hasFilter = isFilterActive(adding.filter);
    const allTeamsLabel = hasFilter
        ? t('Filtered roster')
        : t('All matching active teams');

    return (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-2.5">
            <div className="text-xs text-muted-foreground">
                {isTeamEvent ? t('Team roster') : allTeamsLabel}
            </div>
            {visible.length > 0 && (
                <div className="flex gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                            selection.togglePage(visible.map(({ id }) => id))
                        }
                    >
                        <Check className="mr-1.5 h-4 w-4" />
                        {visible.every(({ id }) => selection.ids.has(id))
                            ? t('Clear shown')
                            : t('Select shown')}
                    </Button>
                    {hasFilter && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={adding.resetFilter}
                        >
                            {t('Reset filters')}
                        </Button>
                    )}
                </div>
            )}
        </div>
    );
}

function RosterSkeleton() {
    return (
        <div className="space-y-2 p-5">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-2/3" />
        </div>
    );
}

function rosterCountLabel(
    members: ParticipantCandidate[],
    t: (key: string) => string,
): string {
    const coaches = members.filter(({ is_coach }) => is_coach).length;
    const athletes = members.length - coaches;
    const athletesLabel = `${athletes} ${t(athletes === 1 ? 'athlete' : 'athletes')}`;
    const coachesLabel = `${coaches} ${t(coaches === 1 ? 'coach' : 'coaches')}`;

    if (coaches === 0) {
        return athletesLabel;
    }

    return athletes === 0 ? coachesLabel : `${athletesLabel}, ${coachesLabel}`;
}

function TeamCandidates({
    team,
    levels,
    selection,
}: {
    team: CandidateTeam;
    levels: FilterOption[];
    selection: AddParticipants['selection'];
}) {
    const { t } = useTranslation();

    return (
        <div className="border-b last:border-b-0">
            <div className="sticky top-0 z-10 border-b bg-sky-50 px-5 py-2.5 backdrop-blur dark:bg-sky-950/30">
                <p className="truncate text-sm font-semibold text-sky-950 dark:text-sky-100">
                    {team.name}
                </p>
                <p className="text-xs text-sky-700 dark:text-sky-300">
                    {rosterCountLabel(team.members, t)}
                </p>
            </div>
            <div className="grid gap-2 p-3 sm:grid-cols-2">
                {team.members.map((candidate) => (
                    <CandidateCard
                        key={candidate.team_member_id}
                        candidate={candidate}
                        levels={levels}
                        selected={selection.ids.has(candidate.id)}
                        onToggle={() => selection.toggle(candidate.id)}
                    />
                ))}
            </div>
        </div>
    );
}
