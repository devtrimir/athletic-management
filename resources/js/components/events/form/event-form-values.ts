import type { EditableEvent, EventFormData, EventVariant } from './types';

export const DEFAULT_PROVISIONAL_REASON =
    'Reference event not available in master data';

export function newEventValues(
    sportId: number | undefined,
    hasOfficialEvents: boolean,
): EventFormData {
    return {
        event_mode: hasOfficialEvents ? 'official' : 'provisional',
        sport_event_variant_id: '',
        sport_event_variant_ids: [],
        sport_id: String(sportId ?? ''),
        name: '',
        event_type: 'individual',
        participants_required: '',
        discipline: '',
        weight_category: '',
        gender_class: 'M',
        provisional_reason: '',
    };
}

export function savedEventValues(event: EditableEvent): EventFormData {
    return {
        event_mode: event.sport_event_variant_id ? 'official' : 'provisional',
        sport_event_variant_id: String(event.sport_event_variant_id ?? ''),
        sport_event_variant_ids: [],
        sport_id: String(event.sport?.id ?? ''),
        name: event.name,
        event_type: event.event_type,
        participants_required: String(event.participants_required ?? ''),
        discipline: event.discipline ?? '',
        weight_category: event.weight_category ?? '',
        gender_class: event.gender_class,
        provisional_reason:
            event.provisional_reason ?? DEFAULT_PROVISIONAL_REASON,
    };
}

/** What an official event says about itself. */
export function variantDetails(variant: EventVariant): Partial<EventFormData> {
    return {
        sport_id: String(variant.sport_id),
        name: variant.name,
        discipline: variant.discipline ?? '',
        weight_category: variant.weight_category ?? '',
        gender_class: variant.gender_class,
    };
}

/** How many people enter an official event, and whether as a team. */
export function variantEntryRules(
    variant: EventVariant,
): Pick<EventFormData, 'event_type' | 'participants_required'> {
    return {
        event_type: variant.is_team_based ? 'team' : 'individual',
        participants_required: String(variant.min_participants || ''),
    };
}
