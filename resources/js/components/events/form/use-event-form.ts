import { useForm } from '@inertiajs/react';
import { useTranslation } from '@/hooks/use-translation';
import {
    DEFAULT_PROVISIONAL_REASON,
    variantDetails,
    variantEntryRules,
} from './event-form-values';
import type { EventFormData, EventVariant } from './types';

/**
 * Values of the event form, and what else changes when a sport, an official
 * event or the kind of event is chosen.
 *
 * With `variantSetsEntryRules`, choosing an official event replaces the event
 * type and the participants. Without it, only empty participants are filled in.
 */
export function useEventForm({
    initialValues,
    eventVariants,
    variantSetsEntryRules = false,
}: {
    initialValues: EventFormData;
    eventVariants: EventVariant[];
    variantSetsEntryRules?: boolean;
}) {
    const { t } = useTranslation();
    const form = useForm<EventFormData>(initialValues);
    const { data } = form;
    const selectedVariant = findVariant(data.sport_event_variant_id);

    function findVariant(id: string): EventVariant | undefined {
        return eventVariants.find((variant) => String(variant.id) === id);
    }

    function update(values: Partial<EventFormData>): void {
        form.setData({ ...data, ...values });
    }

    function missingParticipants(
        variant: EventVariant,
    ): Partial<EventFormData> {
        if (data.participants_required !== '') {
            return {};
        }

        const { participants_required } = variantEntryRules(variant);

        return { participants_required };
    }

    /** Official events of another sport do not stay selected. */
    function selectSport(sportId: string): void {
        const isOfSport = (id: string) =>
            String(findVariant(id)?.sport_id) === sportId;

        update({
            sport_id: sportId,
            sport_event_variant_id: isOfSport(data.sport_event_variant_id)
                ? data.sport_event_variant_id
                : '',
            sport_event_variant_ids:
                data.sport_event_variant_ids.filter(isOfSport),
        });
    }

    function selectVariant(id: string): void {
        const variant = findVariant(id);

        if (!variant) {
            update({ sport_event_variant_id: id });

            return;
        }

        update({
            sport_event_variant_id: id,
            ...variantDetails(variant),
            ...(variantSetsEntryRules
                ? variantEntryRules(variant)
                : missingParticipants(variant)),
        });
    }

    /** Adds or removes one of several official events. */
    function toggleVariant(variant: EventVariant): void {
        const id = String(variant.id);
        const selectedIds = data.sport_event_variant_ids;
        const nextIds = selectedIds.includes(id)
            ? selectedIds.filter((selectedId) => selectedId !== id)
            : [...selectedIds, id];

        update({
            sport_event_variant_ids: nextIds,
            sport_event_variant_id: nextIds[0] ?? '',
            ...(nextIds.length === 1 && {
                ...variantDetails(variant),
                ...missingParticipants(variant),
            }),
        });
    }

    function clearVariants(): void {
        update({ sport_event_variant_ids: [], sport_event_variant_id: '' });
    }

    function chooseOfficial(): void {
        update({ event_mode: 'official' });
    }

    /** Starts from the official event that was selected, if there is one. */
    function chooseProvisional(): void {
        update({
            event_mode: 'provisional',
            provisional_reason:
                data.provisional_reason || t(DEFAULT_PROVISIONAL_REASON),
            ...(selectedVariant && variantDetails(selectedVariant)),
            ...(selectedVariant &&
                !variantSetsEntryRules &&
                missingParticipants(selectedVariant)),
        });
    }

    return {
        ...form,
        selectedVariant,
        update,
        selectSport,
        selectVariant,
        toggleVariant,
        clearVariants,
        chooseOfficial,
        chooseProvisional,
    };
}

export type EventFormState = ReturnType<typeof useEventForm>;
