import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import TeamController from '@/actions/App/Http/Controllers/TeamController';
import type { EditableTeam, LocationType } from './types';

/** Connects the save button of the FormActionBar to the form. */
export const TEAM_FORM_ID = 'team-form';

function idValue(option?: { id: number } | null): string {
    return String(option?.id ?? '');
}

/** Values and saving of the team form. Without a team it adds a new one. */
export function useTeamForm(team?: EditableTeam) {
    const form = useForm({
        sport_id: idValue(team?.sport),
        session_id: idValue(team?.session),
        location_type: team?.location_type ?? 'unit',
        district_id: idValue(team?.district),
        unit_id: idValue(team?.unit),
        name: team?.name ?? '',
        is_active: team?.is_active ?? true,
    });

    /** A team belongs to a unit or to a district, so the old place is cleared. */
    function changeLocationType(locationType: LocationType): void {
        form.setData((data) => ({
            ...data,
            location_type: locationType,
            unit_id: '',
            district_id: '',
        }));
    }

    /** The server takes the district from the unit. */
    function changeUnit(unitId: string): void {
        form.setData((data) => ({
            ...data,
            unit_id: unitId,
            district_id: '',
        }));
    }

    function submit(event: FormEvent): void {
        event.preventDefault();

        if (team) {
            form.patch(TeamController.update.url(team));

            return;
        }

        form.post(TeamController.store.url());
    }

    return { ...form, changeLocationType, changeUnit, submit };
}

export type TeamFormState = ReturnType<typeof useTeamForm>;
