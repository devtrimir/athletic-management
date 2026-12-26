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
import { useTranslation } from '@/hooks/use-translation';

export default function TrainingVenuesCreate({
    statuses,
}: {
    statuses: string[];
}) {
    const { t } = useTranslation();
    const form = useVenueForm();

    setLayoutProps({
        breadcrumbs: [
            {
                title: t('Training venues'),
                href: TrainingVenueController.index.url(),
            },
            { title: t('Create training venue') },
        ],
    });

    return (
        <>
            <Head title={t('Create training venue')} />
            <h1 className="sr-only">{t('Create training venue')}</h1>

            <FormPage>
                <Heading
                    variant="small"
                    title={t('Create training venue')}
                    description={t(
                        'Register a venue that external coaches can use for verified training.',
                    )}
                />
                <VenueForm form={form} statuses={statuses} />
                <FormActionBar
                    formId={VENUE_FORM_ID}
                    title={form.data.name || t('Create training venue')}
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
