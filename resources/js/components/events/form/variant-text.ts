import type { ComboboxItem } from '@/components/combobox';
import { genderClassLabel, participantRange } from '@/lib/events';
import type { EventVariant } from './types';

type Translate = (key: string) => string;

export function variantGender(variant: EventVariant, t: Translate): string {
    return variant.gender_label ?? genderClassLabel(variant.gender_class, t);
}

export function variantType(variant: EventVariant, t: Translate): string {
    return variant.is_team_based ? t('Team') : t('Individual');
}

export function variantPlayerLimit(variant: EventVariant): string {
    return participantRange(variant.min_participants, variant.max_participants);
}

/** One line about an official event, for the cards of the add dialog. */
export function variantSummary(variant: EventVariant, t: Translate): string {
    return [
        variantGender(variant, t),
        `${t('Event type')}: ${variantType(variant, t)}`,
        variant.format,
        variant.result_type,
        `${t('Player limit')}: ${variantPlayerLimit(variant)}`,
    ]
        .filter(Boolean)
        .join(' · ');
}

/** An official event as a choice of the edit dialog's dropdown. */
export function variantItem(variant: EventVariant, t: Translate): ComboboxItem {
    const playerLimit = variantPlayerLimit(variant);
    const description = [
        variantGender(variant, t),
        `${t('Event type')}: ${variantType(variant, t)}`,
        variant.result_type,
        variant.measurement_symbol ?? variant.measurement_unit,
        playerLimit !== '—' && `${t('Player limit')}: ${playerLimit}`,
        variant.substitute_allowed &&
            `${t('Substitutes')}: ${variant.substitute_limit ?? t('Allowed')}`,
    ];

    return {
        value: String(variant.id),
        label: variant.label,
        badge: variantType(variant, t),
        badgeTone: variant.is_team_based ? 'team' : 'individual',
        group: [variant.sport_name, variant.format ?? t('Events')]
            .filter(Boolean)
            .join(' / '),
        description: description.filter(Boolean).join(' · '),
    };
}

export function matchesVariantSearch(
    variant: EventVariant,
    search: string,
): boolean {
    const text = search.trim().toLowerCase();
    const searchedValues = [
        variant.label,
        variant.name,
        variant.sport_name,
        variant.discipline,
        variant.weight_category,
        variant.gender_label,
        variant.format,
    ];

    return searchedValues.some((value) => value?.toLowerCase().includes(text));
}
