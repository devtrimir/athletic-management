import { MapPin } from 'lucide-react';
import { FormCard } from '@/components/shared/form-card';
import { FormGrid } from '@/components/shared/form-grid';
import { useTranslation } from '@/hooks/use-translation';
import { VENUE_FORM_ID } from './use-venue-form';
import type { VenueFormState } from './use-venue-form';
import { VenueFields } from './venue-fields';

/** The form shared by the new and edit pages. A FormActionBar on the page saves it. */
export function VenueForm({
    form,
    statuses,
}: {
    form: VenueFormState;
    statuses: string[];
}) {
    const { t } = useTranslation();

    return (
        <form id={VENUE_FORM_ID} onSubmit={form.submit}>
            <FormCard
                icon={MapPin}
                title={t('Venue details')}
                description={t('Location, radius, and operational status')}
            >
                <FormGrid>
                    <VenueFields form={form} statuses={statuses} />
                </FormGrid>
            </FormCard>
        </form>
    );
}
