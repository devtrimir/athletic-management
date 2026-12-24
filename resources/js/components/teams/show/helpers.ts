import type { Session } from './types';

export function todayIso(): string {
    return new Date().toISOString().slice(0, 10);
}

/** True when any of the values contains the search text, ignoring case. */
export function matchesSearch(
    search: string,
    values: (string | null | undefined)[],
): boolean {
    const query = search.toLowerCase();

    return values.some((value) => value?.toLowerCase().includes(query));
}

export function firstErrorMessage(
    errors: Record<string, string | string[]>,
): string | undefined {
    return Object.values(errors).flat()[0];
}

/** Each session that appears in the rows, once. */
export function uniqueSessions(
    rows: { session: { id: number; name: string } | null }[],
): { id: number; name: string }[] {
    const sessions = new Map<number, { id: number; name: string }>();

    rows.forEach((row) => {
        if (row.session) {
            sessions.set(row.session.id, row.session);
        }
    });

    return Array.from(sessions.values());
}

export type SessionView = 'none' | 'current' | 'archived';

/** The session on screen, and how it relates to the current one. */
export function sessionContext(
    sessions: Session[],
    selectedSessionId: number | null,
): {
    selectedSession: Session | undefined;
    view: SessionView;
    hasFutureSession: boolean;
} {
    const selectedSession =
        sessions.find((session) => session.id === selectedSessionId) ??
        sessions[0];
    const currentSession = sessions.find((session) => session.is_current);

    if (!selectedSession || !currentSession) {
        return { selectedSession, view: 'none', hasFutureSession: false };
    }

    if (selectedSession.id !== currentSession.id) {
        return { selectedSession, view: 'archived', hasFutureSession: false };
    }

    return {
        selectedSession,
        view: 'current',
        hasFutureSession: sessions.some((session) =>
            startsAfter(session, currentSession),
        ),
    };
}

/** Compares by start year, or by id when neither session has one. */
function startsAfter(session: Session, other: Session): boolean {
    if (session.start_year !== undefined && other.start_year !== undefined) {
        return session.start_year > other.start_year;
    }

    if (session.start_year === undefined && other.start_year === undefined) {
        return session.id > other.id;
    }

    return false;
}
