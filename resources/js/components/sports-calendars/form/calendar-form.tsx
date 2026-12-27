import { CalendarSearch } from 'lucide-react';
import { FormCard } from '@/components/shared/form-card';
import { FormGrid } from '@/components/shared/form-grid';
import { useTranslation } from '@/hooks/use-translation';
import { CompetitionFields } from './competition-fields';
import { ReportArrivedField } from './report-arrived-field';
import { ReportCard } from './report-card';
import type { EditableCalendar } from './types';
import { CALENDAR_FORM_ID } from './use-calendar-form';
import type { CalendarFormState } from './use-calendar-form';

/** The form shared by the new and edit pages. A FormActionBar on the page saves it. */
export function CalendarForm({
    form,
    years,
    calendar,
}: {
    form: CalendarFormState;
    years: (string | number)[];
    /** Left out when adding a new one. */
    calendar?: EditableCalendar;
}) {
    const { t } = useTranslation();

    return (
        <form
            id={CALENDAR_FORM_ID}
            onSubmit={form.submit}
            className="space-y-6"
        >
            <FormCard
                icon={CalendarSearch}
                title={t('Competition details')}
                description={t(
                    'Set competition year, name, month and venue for annual sports events.',
                )}
                className="space-y-5"
            >
                <FormGrid>
                    <CompetitionFields form={form} years={years} />
                </FormGrid>
                <ReportArrivedField form={form} />
            </FormCard>

            {form.data.report_arrived && (
                <ReportCard
                    form={form}
                    storedReport={calendar?.report_pdf ?? null}
                />
            )}
        </form>
    );
}
