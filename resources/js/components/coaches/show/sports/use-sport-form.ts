import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import {
    store,
    update,
} from '@/actions/App/Http/Controllers/CoachSportController';
import type { CoachSport } from './types';

/** Values of the add or edit form. Without a sport the form starts empty. */
export function useSportForm({
    coachId,
    sport,
    onSaved,
}: {
    coachId: number;
    sport: CoachSport | null;
    onSaved: () => void;
}) {
    const form = useForm({
        sport_id: sport ? String(sport.id) : '',
        level_master_id: sport?.level_master_id
            ? String(sport.level_master_id)
            : '',
        level: sport?.level ?? '',
        sport_event: sport?.sport_event ?? '',
        is_primary: sport?.is_primary ?? false,
        effective_from: sport?.effective_from ?? '',
        effective_to: sport?.effective_to ?? '',
        notes: sport?.notes ?? '',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        form.transform((data) => ({
            ...data,
            level_master_id: data.level_master_id || null,
            level: data.level || null,
            sport_event: data.sport_event || null,
            effective_from: data.effective_from || null,
            effective_to: data.effective_to || null,
            notes: data.notes || null,
        }));

        const options = { preserveScroll: true, onSuccess: onSaved };

        if (sport?.coach_sport_id) {
            form.patch(
                update.url({
                    coach: coachId,
                    coachSport: sport.coach_sport_id,
                }),
                options,
            );
        } else {
            form.post(store.url(coachId), options);
        }
    }

    return { form, submit };
}

export type SportForm = ReturnType<typeof useSportForm>['form'];
