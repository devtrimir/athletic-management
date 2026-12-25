import { Info } from 'lucide-react';
import { Combobox } from '@/components/combobox';
import { FormField } from '@/components/members/form/form-field';
import { useTranslation } from '@/hooks/use-translation';
import type { EventVariant } from './types';
import type { EventFormState } from './use-event-form';
import {
    variantGender,
    variantItem,
    variantPlayerLimit,
    variantType,
} from './variant-text';

/** Chooses one official event and shows its details. */
export function OfficialEventField({
    form,
    eventVariants,
}: {
    form: EventFormState;
    eventVariants: EventVariant[];
}) {
    const { t } = useTranslation();
    const { data, errors, selectedVariant } = form;
    const variantsOfSport = eventVariants.filter(
        ({ sport_id }) => !data.sport_id || String(sport_id) === data.sport_id,
    );

    return (
        <>
            <FormField
                label={t('Official event')}
                htmlFor="sport_event_variant_id"
                required
                wide
                error={errors.sport_event_variant_id}
            >
                <Combobox
                    id="sport_event_variant_id"
                    value={data.sport_event_variant_id}
                    onValueChange={form.selectVariant}
                    items={variantsOfSport.map((variant) =>
                        variantItem(variant, t),
                    )}
                    placeholder={t('Select official event')}
                    searchPlaceholder={t('Search official events…')}
                    emptyMessage={t('No official events found.')}
                    popoverClassName="w-[min(760px,calc(100vw-2rem))]"
                />
            </FormField>
            {selectedVariant && (
                <OfficialEventDetails variant={selectedVariant} />
            )}
        </>
    );
}

function OfficialEventDetails({ variant }: { variant: EventVariant }) {
    const { t } = useTranslation();
    const unit = variant.measurement_symbol ?? variant.measurement_unit;
    const substitutes = variant.substitute_allowed
        ? (variant.substitute_limit ?? t('Allowed'))
        : t('No');
    const details = [
        { label: t('Gender'), value: variantGender(variant, t) },
        { label: t('Event type'), value: variantType(variant, t) },
        { label: t('Format'), value: variant.format },
        { label: t('Result type'), value: variant.result_type },
        { label: t('Player limit'), value: variantPlayerLimit(variant) },
        { label: t('Unit'), value: unit },
        { label: t('Substitutes'), value: substitutes },
    ];

    return (
        <div className="rounded-lg border bg-muted/20 p-3 @lg:col-span-2">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                <Info className="h-4 w-4 text-muted-foreground" />
                {t('Official event details')}
            </div>
            <div className="grid gap-2 text-sm sm:grid-cols-3">
                {details.map(({ label, value }) => (
                    <span key={label}>
                        {label}: {value ?? '—'}
                    </span>
                ))}
            </div>
        </div>
    );
}
