import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import SportsCalendarController from '@/actions/App/Http/Controllers/SportsCalendarController';
import type { CalendarFormData, EditableCalendar } from './types';

/** Connects the save button of the FormActionBar to the form. */
export const CALENDAR_FORM_ID = 'sports-calendar-form';

function formValues(calendar?: EditableCalendar): CalendarFormData {
    return {
        year: String(calendar?.year ?? new Date().getFullYear()),
        competition_name: calendar?.competition_name ?? '',
        proposed_month: calendar?.proposed_month ?? '',
        proposed_month_annual: calendar?.proposed_month_annual ?? '',
        proposed_venue: calendar?.proposed_venue ?? '',
        report_arrived: calendar?.report_arrived ?? false,
        report_pdf: null,
    };
}

/** Values and saving of the sports calendar form. Without a calendar it adds a new one. */
export function useCalendarForm(calendar?: EditableCalendar) {
    const form = useForm<CalendarFormData>(formValues(calendar));

    function setField<Field extends keyof CalendarFormData>(
        field: Field,
        value: CalendarFormData[Field],
    ): void {
        form.setData((data) => ({ ...data, [field]: value }));
        form.clearErrors(field);
    }

    function submit(event: FormEvent): void {
        event.preventDefault();
        // A file chosen before "Report arrived" was switched off again is not wanted.
        form.transform((data) => ({
            ...data,
            report_pdf: data.report_arrived ? data.report_pdf : null,
        }));

        if (calendar) {
            form.put(SportsCalendarController.update.url(calendar.id), {
                forceFormData: true,
            });

            return;
        }

        form.post(SportsCalendarController.store.url(), {
            forceFormData: true,
        });
    }

    return { ...form, setField, submit };
}

export type CalendarFormState = ReturnType<typeof useCalendarForm>;
