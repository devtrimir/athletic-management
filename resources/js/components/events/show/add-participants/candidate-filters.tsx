import { Search } from 'lucide-react';
import InputError from '@/components/input-error';
import type { FilterOption } from '@/components/shared/filter-select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';
import { PLAYER_CATEGORIES, playerCategoryLabel } from '@/lib/player-category';
import { RoleFilterButtons } from '../role-filter-buttons';
import { countCandidatesBy } from './candidate-filter';
import { CountedFilterSelect } from './counted-filter-select';
import type { AddParticipants } from './use-add-participants';

/** Top part of the dialog: team, totals, search and filters. */
export function CandidateFilters({
    adding,
    levels,
    playersAreOptional,
}: {
    adding: AddParticipants;
    levels: FilterOption[];
    playersAreOptional: boolean;
}) {
    const { t } = useTranslation();
    const { everyone, visible, selected, filter, changeFilter } = adding;
    const coachCount = everyone.filter(({ is_coach }) => is_coach).length;
    const athleteCount = everyone.length - coachCount;

    return (
        <div className="space-y-3 border-b bg-muted/20 px-5 py-4">
            {adding.isTeamEvent && adding.teams.length > 1 && (
                <TeamSelect
                    adding={adding}
                    playersAreOptional={playersAreOptional}
                />
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                    <Label>{t('Eligible roster')}</Label>
                    <p className="text-xs text-muted-foreground">
                        {visible.length} {t('shown')} · {everyone.length}{' '}
                        {t('eligible')}
                        {coachCount > 0 &&
                            ` (${athleteCount} ${t('athletes')}, ${coachCount} ${t('coaches')})`}
                    </p>
                </div>
                <div className="rounded-md border bg-background px-2.5 py-1.5 text-sm">
                    <span className="font-semibold">{selected.length}</span>{' '}
                    <span className="text-muted-foreground">
                        {t('selected')}
                    </span>
                </div>
            </div>

            {coachCount > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <RoleFilterButtons
                        value={filter.role}
                        onChange={(role) => changeFilter({ role })}
                        athleteCount={athleteCount}
                        coachCount={coachCount}
                    />
                </div>
            )}

            <div className="grid gap-3 lg:grid-cols-[minmax(14rem,1fr)_auto_auto]">
                <div className="relative">
                    <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        value={filter.search}
                        onChange={(event) =>
                            changeFilter({ search: event.target.value })
                        }
                        className="pl-8"
                        placeholder={t(
                            'Search name, P.No, role, category, coach…',
                        )}
                    />
                </div>
                <CountedFilterSelect
                    label={t('Category')}
                    value={filter.category}
                    options={PLAYER_CATEGORIES.map((category) => ({
                        value: category,
                        label: playerCategoryLabel(category, t),
                    }))}
                    counts={countCandidatesBy(everyone, 'player_category')}
                    onChange={(category) => changeFilter({ category })}
                />
                <CountedFilterSelect
                    label={t('Tier / level')}
                    value={filter.level}
                    options={levels}
                    counts={countCandidatesBy(everyone, 'player_level')}
                    onChange={(level) => changeFilter({ level })}
                />
            </div>
            <InputError message={adding.error} />
        </div>
    );
}

function TeamSelect({
    adding: { teams, chosenTeamId, chooseTeam },
    playersAreOptional,
}: {
    adding: AddParticipants;
    playersAreOptional: boolean;
}) {
    const { t } = useTranslation();

    return (
        <div className="grid gap-2">
            <Label htmlFor="event-team-select">{t('Select team')}</Label>
            <Select
                value={chosenTeamId ? String(chosenTeamId) : ''}
                onValueChange={(teamId) => chooseTeam(Number(teamId))}
            >
                <SelectTrigger id="event-team-select" className="h-9">
                    <SelectValue placeholder={t('Choose a team')} />
                </SelectTrigger>
                <SelectContent>
                    {teams.map((team) => (
                        <SelectItem key={team.id} value={String(team.id)}>
                            {team.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
                {playersAreOptional
                    ? t('Team players are optional; choose as many as needed.')
                    : t('Select players from one team for this team entry.')}
            </p>
        </div>
    );
}
