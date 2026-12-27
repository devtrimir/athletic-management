import { Head, setLayoutProps } from '@inertiajs/react';
import SportsCalendarController from '@/actions/App/Http/Controllers/SportsCalendarController';
import Heading from '@/components/heading';
import { FormActionBar } from '@/components/shared/form-action-bar';
import { FormPage } from '@/components/shared/form-page';
import { CalendarForm } from '@/components/sports-calendars/form/calendar-form';
import type { EditableCalendar } from '@/components/sports-calendars/form/types';
import {
    CALENDAR_FORM_ID,
    useCalendarForm,
} from '@/components/sports-calendars/form/use-calendar-form';
import { useTranslation } from '@/hooks/use-translation';

export default function SportsCalendarsEdit({
    calendar,
    years,
}: {
    calendar: EditableCalendar;
    years: (string | number)[];
}) {
    const { t } = useTranslation();
    const form = useCalendarForm(calendar);

    setLayoutProps({
        breadcrumbs: [
            {
                title: t('Sports calendars'),
                href: SportsCalendarController.index.url(),
            },
            { title: t('Edit sports calendar') },
        ],
    });

    return (
        <>
            <Head title={t('Edit sports calendar')} />
            <h1 className="sr-only">{t('Edit sports calendar')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('Edit sports calendar')}
                    description={t(
                        'Update competition details and report status for the :year calendar.',
                    ).replace(':year', String(calendar.year))}
                />
                <CalendarForm form={form} years={years} calendar={calendar} />
                <FormActionBar
                    formId={CALENDAR_FORM_ID}
                    title={
                        form.data.competition_name || calendar.competition_name
                    }
                    note={t('Saves the competition and its report together.')}
                    submitLabel={t('Save')}
                    isSaving={form.processing}
                    cancelUrl={SportsCalendarController.index.url()}
                />
            </FormPage>
        </>
    );
}
