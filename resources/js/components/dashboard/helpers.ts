import CoachController from '@/actions/App/Http/Controllers/CoachController';
import type { DashboardSession, SessionKind } from './types';

export function formatCount(count: number): string {
    return count.toLocaleString('hi-IN');
}

export function sessionKind(
    selected: DashboardSession | null,
    current: DashboardSession | null,
): SessionKind {
    if (!selected) {
        return 'none';
    }

    return selected.id === current?.id ? 'current' : 'selected';
}

/** Coach list with the coaches who are, or are not, assigned to a team. */
export function coachesUrl(scope: 'active' | 'inactive'): string {
    return CoachController.index.url({
        query: {
            filter: {
                status_scope: scope,
                has_active_assignment: String(scope === 'active'),
            },
        },
    });
}
