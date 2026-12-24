import { MEDAL_TYPES } from '@/lib/medals';
import type {
    CoachAchievementGroup,
    CoachPromotionGained,
    CoachReward,
    MedalCounts,
} from './types';

/** One tournament entered by one team in one session, with its events. */
export type TournamentGroup = {
    id: string;
    session: CoachAchievementGroup['session'];
    team: CoachAchievementGroup['team'];
    tournament: CoachAchievementGroup['tournament'];
    events: CoachAchievementGroup[];
    medalCounts: MedalCounts;
    playerCount: number;
    prizeMoney: number;
    rewards: CoachReward[];
    promotions: CoachPromotionGained[];
};

function sum(values: number[]): number {
    return values.reduce((total, value) => total + value, 0);
}

function prizeMoney({ players, rewards }: CoachAchievementGroup): number {
    const benefits = players.flatMap((player) => player.benefits);

    return (
        sum(benefits.map((benefit) => Number(benefit.cash_amount ?? 0))) +
        sum(rewards.map((reward) => Number(reward.cash_reward_amount ?? 0)))
    );
}

function countMedals(events: CoachAchievementGroup[]): MedalCounts {
    const counts: MedalCounts = { GOLD: 0, SILVER: 0, BRONZE: 0, MERIT: 0 };

    for (const { medal_counts: medalCounts } of events) {
        for (const medal of MEDAL_TYPES) {
            counts[medal] += medalCounts[medal];
        }
    }

    return counts;
}

function toTournamentGroup(
    id: string,
    events: CoachAchievementGroup[],
): TournamentGroup {
    const { session, team, tournament } = events[0];
    // Tournaments outside the official tiers are listed, but do not count.
    const isCounted = (tournament.tier_code ?? 'OTHER') !== 'OTHER';
    const counted = isCounted ? events : [];

    return {
        id,
        session,
        team,
        tournament,
        events,
        medalCounts: countMedals(counted),
        playerCount: sum(counted.map(({ players }) => players.length)),
        prizeMoney: sum(counted.map(prizeMoney)),
        rewards: counted.flatMap(({ rewards }) => rewards),
        promotions: counted.flatMap(({ promotions }) => promotions),
    };
}

/** Highest tier first, then the latest, then by name. */
function compareTournaments(
    { tournament: a }: TournamentGroup,
    { tournament: b }: TournamentGroup,
): number {
    return (
        (b.tier_weight ?? 0) - (a.tier_weight ?? 0) ||
        (b.date_from ?? '').localeCompare(a.date_from ?? '') ||
        a.name.localeCompare(b.name)
    );
}

export function groupByTournament(
    groups: CoachAchievementGroup[],
): TournamentGroup[] {
    const eventsById = new Map<string, CoachAchievementGroup[]>();

    for (const group of groups) {
        const id = `${group.session.id}:${group.team.id}:${group.tournament.id}`;

        eventsById.set(id, [...(eventsById.get(id) ?? []), group]);
    }

    return [...eventsById]
        .map(([id, events]) => toTournamentGroup(id, events))
        .sort(compareTournaments);
}
