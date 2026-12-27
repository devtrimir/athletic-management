import { router } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import { store as storeAchievementContext } from '@/actions/App/Http/Controllers/MemberAchievementContextController';
import { useTranslation } from '@/hooks/use-translation';
import type { Member } from '../types';
import {
    emptyQuickAddForm,
    eventItems,
    findTeamAchievement,
    quickAddPayload,
    selectedId,
    sportItems,
    teamItems,
    tournamentItems,
} from './quick-add-options';
import type { QuickAddAchievementForm, QuickAddOptions } from './types';

type MedalType = QuickAddAchievementForm['medal_type'];

/** State, dependent options and saving for the "Add achievement" dialog. */
export function useQuickAddAchievement(
    member: Member,
    options: QuickAddOptions,
    onSaved: () => void,
) {
    const { t } = useTranslation();
    const { sessions, sports, tournaments, events, eventTeams } = options;
    const [form, setForm] = useState(() => emptyQuickAddForm());
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState(false);

    const setField = (
        field: keyof QuickAddAchievementForm,
        value: string,
    ): void => {
        setErrors((current) => {
            if (!(field in current)) {
                return current;
            }

            const next = { ...current };

            delete next[field];

            return next;
        });
        setForm((current) => ({ ...current, [field]: value }));
    };

    const sessionId = selectedId(form.session_id);
    const sportId = selectedId(form.event_sport_id || form.sport_id);
    const isHistorical = form.is_historical_session === '1';
    const hasSession =
        sessionId > 0 || (isHistorical && form.session_name.trim() !== '');
    const canSelectTournament = hasSession && form.tier_id.trim() !== '';

    const selectedTournament =
        tournaments.find((item) => String(item.id) === form.tournament_id) ??
        null;
    const selectedEvent =
        events.find((item) => String(item.id) === form.event_id) ?? null;
    const selectedTeamAchievement = findTeamAchievement(
        selectedEvent,
        form.team_id,
    );
    // Memoized because an effect below depends on it.
    const teams = useMemo(
        () =>
            teamItems(eventTeams ?? [], {
                sessionId,
                sportId,
                includeInactive: isHistorical,
            }),
        [eventTeams, sessionId, sportId, isHistorical],
    );

    /* eslint-disable react-hooks/set-state-in-effect -- Picking a tournament,
       event or team fills in the fields that depend on it. */

    useEffect(() => {
        if (teams.some((team) => team.value === form.team_id)) {
            return;
        }

        setField('team_id', teams.length === 1 ? teams[0].value : '');
    }, [teams, form.team_id]);

    useEffect(() => {
        if (selectedTournament === null) {
            return;
        }

        const tournamentSportId =
            selectedTournament.sports[0]?.id ?? selectedTournament.sport_id;

        setForm((current) => ({
            ...current,
            tournament_name: selectedTournament.name,
            game_level_id: selectedTournament.game_level_id
                ? String(selectedTournament.game_level_id)
                : current.game_level_id,
            venue: selectedTournament.venue ?? current.venue,
            date_from: selectedTournament.date_from ?? current.date_from,
            date_to: selectedTournament.date_to ?? current.date_to,
            sport_id: tournamentSportId
                ? String(tournamentSportId)
                : current.sport_id,
            event_sport_id: tournamentSportId
                ? String(tournamentSportId)
                : current.event_sport_id,
        }));
    }, [selectedTournament]);

    useEffect(() => {
        if (selectedEvent === null) {
            return;
        }

        const onlyTeamAchievement = findTeamAchievement(selectedEvent, '');

        setForm((current) => ({
            ...current,
            event_name: selectedEvent.name,
            event_sport_id: String(selectedEvent.sport_id),
            sport_id: current.sport_id || String(selectedEvent.sport_id),
            event_type: selectedEvent.event_type,
            participants_required: selectedEvent.participants_required
                ? String(selectedEvent.participants_required)
                : '',
            gender_class: selectedEvent.gender_class,
            discipline: selectedEvent.discipline ?? '',
            weight_category: selectedEvent.weight_category ?? '',
            team_id: onlyTeamAchievement
                ? String(onlyTeamAchievement.team_id)
                : current.team_id,
            medal_type:
                (onlyTeamAchievement?.medal_type as MedalType | null) ||
                current.medal_type,
            position: String(onlyTeamAchievement?.position ?? current.position),
        }));
    }, [selectedEvent]);

    useEffect(() => {
        if (selectedTeamAchievement === null) {
            return;
        }

        setForm((current) => ({
            ...current,
            medal_type:
                (selectedTeamAchievement.medal_type as MedalType | null) ||
                current.medal_type,
            position: String(
                selectedTeamAchievement.position ?? current.position,
            ),
        }));
    }, [selectedTeamAchievement]);

    /* eslint-enable react-hooks/set-state-in-effect */

    const submit = (): void => {
        setErrors({});
        setSaving(true);

        router.post(
            storeAchievementContext.url(member),
            quickAddPayload(form),
            {
                forceFormData: true,
                // Also runs when the server or the connection fails, so the form stays usable.
                onFinish: () => setSaving(false),
                onError: (serverErrors: Record<string, string | string[]>) => {
                    setErrors(
                        Object.fromEntries(
                            Object.entries(serverErrors).map(([key, value]) => [
                                key,
                                Array.isArray(value) ? value[0] : String(value),
                            ]),
                        ),
                    );
                },
                onSuccess: () => {
                    setForm(emptyQuickAddForm(String(sessions[0]?.id ?? '')));
                    setErrors({});
                    onSaved();
                    router.reload();
                },
            },
        );
    };

    return {
        form,
        errors,
        saving,
        setField,
        getError: (field: keyof QuickAddAchievementForm): string =>
            errors[field] ?? '',
        submit,
        canSelectTournament,
        selectedTournament,
        selectedEvent,
        selectedTeamAchievement,
        tournaments: canSelectTournament
            ? tournamentItems(tournaments, sessionId, form.tier_id)
            : [],
        sports: sportItems(sports, selectedTournament, t),
        events: eventItems(
            events,
            {
                tournamentId: form.tournament_id,
                sportId,
                memberGender: member.gender,
            },
            t,
        ),
        teams,
    };
}

export type QuickAddAchievement = ReturnType<typeof useQuickAddAchievement>;
