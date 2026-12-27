import type { MemberPreview, PlayableSportItem } from './types';

/** District first, unlike the members list, which shows the unit first. */
export function postingLocation(data: MemberPreview): string | null {
    return data.posting_district?.name ?? data.current_unit?.name ?? null;
}

export function normalizePreview(data: MemberPreview): MemberPreview {
    return {
        ...data,
        playable_sports: Array.isArray(data.playable_sports)
            ? data.playable_sports
            : [],
        status_history: Array.isArray(data.status_history)
            ? data.status_history
            : [],
        team_history: Array.isArray(data.team_history) ? data.team_history : [],
        achievements: Array.isArray(data.achievements) ? data.achievements : [],
    };
}

export function playableSportDetails(sport: PlayableSportItem): string {
    return (
        [
            sport.role,
            sport.sport_event,
            sport.weight,
            sport.position,
            sport.notes,
        ]
            .filter(Boolean)
            .join(' · ') || '—'
    );
}
