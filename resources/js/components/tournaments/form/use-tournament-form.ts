import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import TournamentController from '@/actions/App/Http/Controllers/TournamentController';
import type { EditableTournament, TournamentFormData } from './types';

/** Connects the save button of the FormActionBar to the form. */
export const TOURNAMENT_FORM_ID = 'tournament-form';

function idValue(id: number | null | undefined): string {
    return String(id ?? '');
}

function savedSportIds(tournament?: EditableTournament): string[] {
    if (!tournament) {
        return [];
    }

    const { sports, sport } = tournament;

    if (sports.length > 0) {
        return sports.map(({ id }) => String(id));
    }

    return sport ? [String(sport.id)] : [];
}

/** Values and saving of the tournament form. Without a tournament it adds a new one. */
export function useTournamentForm(tournament?: EditableTournament) {
    const form = useForm<TournamentFormData>({
        name: tournament?.name ?? '',
        session_id: idValue(tournament?.session?.id),
        tier_id: idValue(tournament?.tier?.id),
        game_level_id: idValue(tournament?.game_level_id),
        sport_ids: savedSportIds(tournament),
        date_from: tournament?.date_from ?? '',
        date_to: tournament?.date_to ?? '',
        venue: tournament?.venue ?? '',
        raw_date_text: tournament?.raw_date_text ?? '',
    });

    function submit(event: FormEvent): void {
        event.preventDefault();

        if (tournament) {
            form.put(TournamentController.update.url(tournament.id));

            return;
        }

        form.post(TournamentController.store.url());
    }

    return { ...form, submit };
}

export type TournamentFormState = ReturnType<typeof useTournamentForm>;
