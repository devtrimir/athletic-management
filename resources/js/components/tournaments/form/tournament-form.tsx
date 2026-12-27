import type { ReactNode } from 'react';
import { FormGrid } from '@/components/shared/form-grid';
import { useTranslation } from '@/hooks/use-translation';
import { DetailFields } from './detail-fields';
import { SportsField } from './sports-field';
import { TimingFields } from './timing-fields';
import type { TournamentFormOptions } from './types';
import { TOURNAMENT_FORM_ID } from './use-tournament-form';
import type { TournamentFormState } from './use-tournament-form';

/** The form shared by the new and edit pages. A FormActionBar on the page saves it. */
export function TournamentForm({
    form,
    options,
}: {
    form: TournamentFormState;
    options: TournamentFormOptions;
}) {
    const { t } = useTranslation();

    return (
        <form
            id={TOURNAMENT_FORM_ID}
            onSubmit={form.submit}
            className="divide-y rounded-xl border bg-card"
        >
            <FormSection title={t('Tournament details')}>
                <DetailFields form={form} options={options} />
            </FormSection>
            <FormSection
                title={t('Event sports')}
                description={t(
                    'Select all sports covered by this tournament. You can add individual events for any of them.',
                )}
            >
                <SportsField form={form} sports={options.sports} />
            </FormSection>
            <FormSection
                title={t('Venue and timing')}
                description={t(
                    'Optional details help with planning and reporting.',
                )}
            >
                <TimingFields form={form} />
            </FormSection>
        </form>
    );
}

function FormSection({
    title,
    description,
    children,
}: {
    title: string;
    description?: string;
    children: ReactNode;
}) {
    return (
        <section className="space-y-5 p-6">
            <div className="space-y-1">
                <h2 className="text-sm font-medium">{title}</h2>
                {description && (
                    <p className="text-xs text-muted-foreground">
                        {description}
                    </p>
                )}
            </div>
            <FormGrid>{children}</FormGrid>
        </section>
    );
}
