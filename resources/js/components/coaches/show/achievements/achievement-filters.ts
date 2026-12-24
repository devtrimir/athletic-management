import type { FilterOption } from '@/components/shared/filter-select';
import type { CoachAchievementGroup } from './types';

/** An empty value means the filter is off. */
export type AchievementFilters = {
    search: string;
    session: string;
    tier: string;
    medal: string;
};

export const NO_FILTERS: AchievementFilters = {
    search: '',
    session: '',
    tier: '',
    medal: '',
};

const NO_TIER = 'unknown';

function tierKey({ tournament }: CoachAchievementGroup): string {
    return tournament.tier_code ?? NO_TIER;
}

function searchText({
    session,
    team,
    tournament,
    event,
    players,
}: CoachAchievementGroup): string {
    return [
        session.name,
        team.name,
        tournament.name,
        tournament.tier_code,
        tournament.venue,
        event.name,
        event.gender_class,
        event.discipline,
        event.weight_category,
        event.sport?.name,
        tournament.sport?.name,
        ...players.flatMap(({ member, medal_type: medal }) => [
            member.full_name,
            member.pno,
            medal,
        ]),
    ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
}

export function filterGroups(
    groups: CoachAchievementGroup[],
    { search, session, tier, medal }: AchievementFilters,
): CoachAchievementGroup[] {
    const query = search.trim().toLowerCase();

    return groups.filter(
        (group) =>
            (session === '' || String(group.session.id) === session) &&
            (tier === '' || tierKey(group) === tier) &&
            (medal === '' ||
                group.players.some((player) => player.medal_type === medal)) &&
            (query === '' || searchText(group).includes(query)),
    );
}

function uniqueOptions(options: FilterOption[]): FilterOption[] {
    return [
        ...new Map(options.map((option) => [option.value, option])).values(),
    ];
}

export function sessionOptions(
    groups: CoachAchievementGroup[],
): FilterOption[] {
    return uniqueOptions(
        groups.map(({ session }) => ({
            value: String(session.id),
            label: session.name,
        })),
    );
}

export function tierOptions(
    groups: CoachAchievementGroup[],
    unknownLabel: string,
): FilterOption[] {
    return uniqueOptions(
        groups.map((group) => ({
            value: tierKey(group),
            label: group.tournament.tier_code ?? unknownLabel,
        })),
    );
}
