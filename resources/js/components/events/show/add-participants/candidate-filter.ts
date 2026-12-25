import type { ParticipantCandidate } from '../types';

export type RoleFilter = 'all' | 'players' | 'coaches';

export type CandidateFilter = {
    role: RoleFilter;
    category: string;
    level: string;
    search: string;
};

export const EMPTY_FILTER: CandidateFilter = {
    role: 'all',
    category: '',
    level: '',
    search: '',
};

export function isFilterActive(filter: CandidateFilter): boolean {
    return Boolean(
        filter.role !== 'all' ||
        filter.category ||
        filter.level ||
        filter.search.trim(),
    );
}

export function matchesFilter(
    candidate: ParticipantCandidate,
    { role, category, level, search }: CandidateFilter,
): boolean {
    if (
        role !== 'all' &&
        Boolean(candidate.is_coach) !== (role === 'coaches')
    ) {
        return false;
    }

    if (category && candidate.player_category !== category) {
        return false;
    }

    if (level && candidate.player_level !== level) {
        return false;
    }

    return searchText(candidate).includes(search.trim().toLowerCase());
}

/** One text, so that a search can span two values, such as name and P.No. */
function searchText(candidate: ParticipantCandidate): string {
    return [
        candidate.full_name,
        candidate.pno,
        candidate.role,
        candidate.is_coach ? 'coach' : '',
        candidate.player_category,
        candidate.player_level,
        candidate.sport_event,
    ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
}

/** How many candidates have each category or level. */
export function countCandidatesBy(
    candidates: ParticipantCandidate[],
    field: 'player_category' | 'player_level',
): Record<string, number> {
    const counts: Record<string, number> = {};

    candidates.forEach((candidate) => {
        const value = candidate[field];
        counts[value] = (counts[value] ?? 0) + 1;
    });

    return counts;
}
