import { Head, setLayoutProps } from '@inertiajs/react';
import SportsCalendarController from '@/actions/App/Http/Controllers/SportsCalendarController';
import Heading from '@/components/heading';
import { FormActionBar } from '@/components/shared/form-action-bar';
import { FormPage } from '@/components/shared/form-page';
import { CalendarForm } from '@/components/sports-calendars/form/calendar-form';
import {
    CALENDAR_FORM_ID,
    useCalendarForm,
} from '@/components/sports-calendars/form/use-calendar-form';
import { useTranslation } from '@/hooks/use-translation';

export default function SportsCalendarsCreate({
    years,
}: {
    years: (string | number)[];
}) {
    const { t } = useTranslation();
    const form = useCalendarForm();

    setLayoutProps({
        breadcrumbs: [
            {
                title: t('Sports calendars'),
                href: SportsCalendarController.index.url(),
            },
            { title: t('Create sports calendar') },
        ],
    });

    return (
        <>
            <Head title={t('Create sports calendar')} />
            <h1 className="sr-only">{t('Create sports calendar')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('Create sports calendar')}
                    description={t(
                        'Create a yearly sports calendar row with competition and venue details.',
                    )}
                />
                <CalendarForm form={form} years={years} />
                <FormActionBar
                    formId={CALENDAR_FORM_ID}
                    title={
                        form.data.competition_name ||
                        t('Create sports calendar')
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
