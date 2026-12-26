import type { ComboboxItem } from '@/components/combobox';
import { formatDateRange } from '@/lib/dates';
import type {
    EventOption,
    EventTeamRow,
    QuickAddAchievementForm,
    QuickAddOptions,
    TournamentOption,
} from './types';

type Translate = (key: string) => string;

/** Form value as an id, or 0 when nothing is selected. */
export function selectedId(value: string): number {
    return Number.parseInt(value, 10) || 0;
}

function joinDetails(parts: (string | null | undefined)[]): string {
    return parts.filter(Boolean).join(' · ');
}

export function tournamentItems(
    tournaments: TournamentOption[],
    sessionId: number,
    tierId: string,
): ComboboxItem[] {
    return tournaments
        .filter(
            (tournament) =>
                (sessionId === 0 || tournament.session_id === sessionId) &&
                (!tierId || String(tournament.tier_id) === tierId),
        )
        .map((tournament) => ({
            value: String(tournament.id),
            label: tournament.name,
            description: joinDetails([
                tournament.venue,
                formatDateRange(tournament.date_from, tournament.date_to),
                tournament.sports.map((sport) => sport.name).join(', '),
            ]),
        }));
}

/** All sports, split by whether the selected tournament already has them. */
export function sportItems(
    sports: QuickAddOptions['sports'],
    tournament: TournamentOption | null,
    t: Translate,
): ComboboxItem[] {
    if (tournament === null) {
        return sports.map((sport) => ({
            value: String(sport.id),
            label: sport.name,
        }));
    }

    const attachedIds = new Set(tournament.sports.map((sport) => sport.id));

    return sports.map((sport) => {
        const isAttached = attachedIds.has(sport.id);

        return {
            value: String(sport.id),
            label: sport.name,
            group: isAttached
                ? t('Already in tournament')
                : t('Add to tournament'),
            description: isAttached
                ? t('Already attached to selected tournament')
                : t('Will be added to selected tournament on save'),
        };
    });
}

function isEventOpenToGender(
    memberGender: string | null | undefined,
    eventGender: string | null | undefined,
): boolean {
    const member = (memberGender ?? '').toUpperCase();
    const event = (eventGender ?? '').toUpperCase();

    if (['', 'OPEN', 'MIXED'].includes(event)) {
        return true;
    }

    if (['M', 'MALE'].includes(member)) {
        return event === 'M';
    }

    if (['F', 'FEMALE'].includes(member)) {
        return event === 'F';
    }

    return true;
}

export function eventItems(
    events: EventOption[],
    selection: { tournamentId: string; sportId: number; memberGender: string },
    t: Translate,
): ComboboxItem[] {
    const { tournamentId, sportId, memberGender } = selection;

    if (!tournamentId) {
        return [];
    }

    return events
        .filter(
            (event) =>
                String(event.tournament_id) === tournamentId &&
                (sportId === 0 || event.sport_id === sportId) &&
                isEventOpenToGender(memberGender, event.gender_class),
        )
        .map((event) => ({
            value: String(event.id),
            label: event.name,
            badge: t(event.event_type === 'team' ? 'Team' : 'Individual'),
            badgeTone: event.event_type === 'team' ? 'team' : 'individual',
            description: joinDetails([
                event.sport?.name,
                event.discipline,
                event.weight_category,
                event.gender_class,
            ]),
        }));
}

/**
 * Teams matching the session and sport. When none match both, falls back to
 * the session alone, or to the sport alone when no session is selected.
 */
export function teamItems(
    teams: EventTeamRow[],
    selection: { sessionId: number; sportId: number; includeInactive: boolean },
): ComboboxItem[] {
    const { sessionId, sportId, includeInactive } = selection;
    const selectable = teams.filter(
        (team) => includeInactive || team.is_active,
    );
    const sessionLabel = (team: EventTeamRow) =>
        team.session?.name ? ` (${team.session.name})` : '';
    const sportLabel = (team: EventTeamRow) =>
        team.sport?.name ? ` - ${team.sport.name}` : '';

    const matching = selectable.filter(
        (team) =>
            (sessionId === 0 ||
                !team.session?.id ||
                team.session.id === sessionId) &&
            (sportId === 0 || !team.sport || team.sport.id === sportId),
    );

    if (matching.length > 0) {
        return matching.map((team) => ({
            value: String(team.id),
            label: team.name + sessionLabel(team) + sportLabel(team),
        }));
    }

    if (sessionId > 0) {
        return selectable
            .filter((team) => team.session?.id === sessionId)
            .map((team) => ({
                value: String(team.id),
                label: team.name + sportLabel(team),
            }));
    }

    if (sportId > 0) {
        return selectable
            .filter((team) => team.sport?.id === sportId)
            .map((team) => ({
                value: String(team.id),
                label: team.name + sessionLabel(team),
            }));
    }

    return [];
}

/** The team result already recorded for the event, when it is clear which. */
export function findTeamAchievement(event: EventOption | null, teamId: string) {
    if (event?.event_type !== 'team') {
        return null;
    }

    const achievements = event.team_achievements ?? [];

    if (teamId) {
        return (
            achievements.find((item) => String(item.team_id) === teamId) ?? null
        );
    }

    return achievements.length === 1 ? achievements[0] : null;
}

export function emptyQuickAddForm(sessionId = ''): QuickAddAchievementForm {
    return {
        tournament_id: '',
        event_id: '',
        reuse_mode: 'auto',
        tournament_name: '',
        session_id: sessionId,
        session_name: '',
        session_start_year: '',
        session_end_year: '',
        is_historical_session: '',
        tier_id: '',
        game_level_id: '',
        sport_id: '',
        venue: '',
        date_from: '',
        date_to: '',
        event_name: '',
        event_sport_id: '',
        gender_class: 'OPEN',
        event_type: 'individual',
        discipline: '',
        weight_category: '',
        participants_required: '',
        team_id: '',
        medal_type: '',
        position: '',
        medal_position: '',
        remarks: '',
        provisional_reason: 'Match not found in system, create new context.',
        allow_inactive_member: '',
    };
}

const ID_FIELDS = [
    'session_id',
    'team_id',
    'sport_id',
    'event_sport_id',
    'tier_id',
    'game_level_id',
    'tournament_id',
    'event_id',
] as const;

/** Form data as the server expects it: clean ids, no empty references. */
export function quickAddPayload(
    form: QuickAddAchievementForm,
): Record<string, string> {
    const payload: Record<string, string> = { ...form };

    for (const field of ID_FIELDS) {
        const id = form[field].trim();

        payload[field] = /^\d+$/.test(id) && id !== '0' ? id : '';
    }

    if (!payload.tournament_id) {
        delete payload.tournament_id;
    }

    if (!payload.event_id) {
        delete payload.event_id;
    }

    if (form.is_historical_session === '1' && !payload.session_id) {
        delete payload.session_id;
    }

    if (!payload.event_sport_id && payload.sport_id) {
        payload.event_sport_id = payload.sport_id;
    }

    return payload;
}
