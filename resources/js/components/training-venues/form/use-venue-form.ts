import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import TrainingVenueController from '@/actions/App/Http/Controllers/TrainingVenueController';
import type { TrainingVenue } from '../types';

/** Connects the save button of the FormActionBar to the form. */
export const VENUE_FORM_ID = 'training-venue-form';

function formValues(venue?: TrainingVenue) {
    return {
        name: venue?.name ?? '',
        code: venue?.code ?? '',
        address: venue?.address ?? '',
        city: venue?.city ?? '',
        state: venue?.state ?? '',
        latitude: venue?.latitude ?? '',
        longitude: venue?.longitude ?? '',
        allowed_radius_meters: String(venue?.allowed_radius_meters ?? 100),
        status: venue?.status ?? 'active',
        remarks: venue?.remarks ?? '',
    };
}

/** Values and saving of the venue form. Without a venue it adds a new one. */
export function useVenueForm(venue?: TrainingVenue) {
    const form = useForm(formValues(venue));

    function submit(event: FormEvent): void {
        event.preventDefault();

        if (venue) {
            form.put(TrainingVenueController.update.url(venue.id));

            return;
        }

        form.post(TrainingVenueController.store.url());
    }

    return { ...form, submit };
}

export type VenueFormState = ReturnType<typeof useVenueForm>;
