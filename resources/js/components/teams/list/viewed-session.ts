import type { TeamsIndexProps } from './types';

/** The session whose rosters are listed, and whether it is a past one. */
export function viewedSession({
    filters,
    sessions,
    selectedSessionId,
}: Pick<TeamsIndexProps, 'filters' | 'sessions' | 'selectedSessionId'>) {
    const id =
        filters.session_id ??
        (selectedSessionId ? String(selectedSessionId) : null);

    return {
        id,
        session: sessions.find((item) => String(item.id) === id) ?? null,
        currentSession:
            sessions.find((item) => item.id === selectedSessionId) ?? null,
        isArchived:
            selectedSessionId !== null &&
            id !== null &&
            Number(id) !== selectedSessionId,
    };
}
