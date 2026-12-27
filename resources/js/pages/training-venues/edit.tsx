import { Head, setLayoutProps } from '@inertiajs/react';
import TrainingVenueController from '@/actions/App/Http/Controllers/TrainingVenueController';
import Heading from '@/components/heading';
import { FormActionBar } from '@/components/shared/form-action-bar';
import { FormPage } from '@/components/shared/form-page';
import {
    VENUE_FORM_ID,
    useVenueForm,
} from '@/components/training-venues/form/use-venue-form';
import { VenueForm } from '@/components/training-venues/form/venue-form';
import type { TrainingVenue } from '@/components/training-venues/types';
import { useTranslation } from '@/hooks/use-translation';

export default function TrainingVenuesEdit({
    trainingVenue: venue,
    statuses,
}: {
    trainingVenue: TrainingVenue;
    statuses: string[];
}) {
    const { t } = useTranslation();
    const form = useVenueForm(venue);

    setLayoutProps({
        breadcrumbs: [
            {
                title: t('Training venues'),
                href: TrainingVenueController.index.url(),
            },
            {
                title: venue.name,
                href: TrainingVenueController.show.url(venue.id),
            },
            { title: t('Edit training venue') },
        ],
    });

    return (
        <>
            <Head title={t('Edit training venue')} />
            <h1 className="sr-only">{t('Edit training venue')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('Edit training venue')}
                    description={t(
                        'Update venue location, attendance radius, and availability.',
                    )}
                />
                <VenueForm form={form} statuses={statuses} />
                <FormActionBar
                    formId={VENUE_FORM_ID}
                    title={form.data.name || venue.name}
                    note={t(
                        'An active venue needs its latitude and longitude.',
                    )}
                    submitLabel={t('Save')}
                    isSaving={form.processing}
                    cancelUrl={TrainingVenueController.index.url()}
                />
            </FormPage>
        </>
    );
}
