import type { RecordEvent } from '@/components/shared/promotions/records-by-event';
import type { PromotionMode } from '@/components/shared/promotions/types';
import type {
    CoachedSessionOption,
    CoachPromotion,
    EvidenceOption,
} from './types';

type EvidenceIds = {
    session_id: number;
    tournament_id: number;
    event_id: number | null;
    team_id: number;
};

/** The ids joined by ":". Event 0 stands for all events of the tournament. */
function evidenceKey(ids: EvidenceIds): string {
    return [
        ids.session_id,
        ids.tournament_id,
        ids.event_id ?? 0,
        ids.team_id,
    ].join(':');
}

export function evidenceIds(key: string): EvidenceIds {
    const [sessionId, tournamentId, eventId, teamId] = key
        .split(':')
        .map(Number);

    return {
        session_id: sessionId,
        tournament_id: tournamentId,
        event_id: eventId > 0 ? eventId : null,
        team_id: teamId,
    };
}

export function savedEvidenceKeys(promotion: CoachPromotion | null): string[] {
    return (promotion?.evidences ?? []).flatMap((evidence) =>
        evidence.team_id === null
            ? []
            : [evidenceKey({ ...evidence, team_id: evidence.team_id })],
    );
}

/** The events a promotion or cash reward was given for. */
export function recordEvents(
    { evidences }: CoachPromotion,
    t: (key: string) => string,
): RecordEvent[] {
    return evidences.map((evidence) => ({
        key: evidenceKey({ ...evidence, team_id: evidence.team_id ?? 0 }),
        name: evidence.event?.name ?? t('All Events'),
        tournament: evidence.tournament?.name,
        team: evidence.team?.name,
        medalCounts: evidence.medal_counts,
    }));
}

function tournamentOptions(
    session: CoachedSessionOption['session'],
    entry: CoachedSessionOption['tournaments'][number],
    t: (key: string) => string,
): EvidenceOption[] {
    const { tournament, team, events = [] } = entry;
    const ids = {
        session_id: session.id,
        tournament_id: tournament.id,
        team_id: team.id,
    };
    const shared = {
        sessionId: session.id,
        sessionName: session.name,
        tournamentId: tournament.id,
        tournamentName: tournament.name,
        tierCode: tournament.tier_code,
        teamId: team.id,
        teamName: team.name,
    };

    if (events.length === 0) {
        return [
            {
                ...shared,
                key: evidenceKey({ ...ids, event_id: null }),
                eventName: t('All Events'),
                medalCounts: {},
                playerNames: [],
                usedBy: {
                    promotion: { isUsed: false },
                    reward: { isUsed: false },
                },
            },
        ];
    }

    return events.map((option) => ({
        ...shared,
        key: evidenceKey({ ...ids, event_id: option.event.id }),
        eventName: option.event.name,
        eventType: option.event.event_type,
        medalCounts: option.medal_counts,
        playerNames: (option.players ?? []).map(
            ({ member }) => member.full_name,
        ),
        usedBy: {
            promotion: {
                isUsed: Boolean(option.used_in_promotion),
                recordId: option.used_promotion_id,
            },
            reward: {
                isUsed: Boolean(option.used_in_reward),
                recordId: option.used_reward_id,
            },
        },
    }));
}

export function buildEvidenceOptions(
    sessions: CoachedSessionOption[],
    t: (key: string) => string,
): EvidenceOption[] {
    return sessions.flatMap(({ session, tournaments }) =>
        tournaments.flatMap((entry) => tournamentOptions(session, entry, t)),
    );
}

/** Each event can justify one promotion and one reward. */
export function isUsedElsewhere(
    option: EvidenceOption,
    mode: PromotionMode,
    promotionId: number | undefined,
): boolean {
    const { isUsed, recordId } = option.usedBy[mode];

    return isUsed && recordId !== promotionId;
}

export function filterEvidence(
    options: EvidenceOption[],
    sessionId: string,
    search: string,
): EvidenceOption[] {
    const query = search.trim() ? search.toLowerCase() : '';

    return options.filter((option) => {
        if (sessionId !== 'all' && String(option.sessionId) !== sessionId) {
            return false;
        }

        return [
            option.tournamentName,
            option.eventName,
            option.teamName,
            option.tierCode ?? '',
        ].some((text) => text.toLowerCase().includes(query));
    });
}

export type EvidenceGroup = { key: string; options: EvidenceOption[] };

/** Events of one team at one tournament, in the order the server sent them. */
export function groupByTournament(options: EvidenceOption[]): EvidenceGroup[] {
    const groups = new Map<string, EvidenceOption[]>();

    for (const option of options) {
        const key = `${option.sessionId}:${option.tournamentId}:${option.teamId}`;

        groups.set(key, [...(groups.get(key) ?? []), option]);
    }

    return Array.from(groups, ([key, groupOptions]) => ({
        key,
        options: groupOptions,
    }));
}
