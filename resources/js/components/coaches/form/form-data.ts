import type {
    CoachFormData,
    EditableCoach,
    PersonDetails,
    PrefillMember,
} from './types';

/** Connects the save button of the FormActionBar to the form. */
export const COACH_FORM_ID = 'coach-form';

function idValue(id: number | null | undefined): string {
    return String(id ?? '');
}

/** The details that a coach and an athlete both have. */
function personFormData(person?: PersonDetails | null) {
    return {
        full_name: person?.full_name ?? '',
        full_name_en: person?.full_name_en ?? '',
        father_name: person?.father_name ?? '',
        pno: person?.pno ?? '',
        mobile: person?.mobile ?? '',
        email: person?.email ?? '',
        address: person?.address ?? '',
        gender: person?.gender ?? '',
        date_of_birth: person?.date_of_birth ?? '',
        blood_group: person?.blood_group ?? '',
        home_district_id: idValue(person?.home_district_id),
        other_home_district: person?.other_home_district ?? '',
        rank_master_id: idValue(person?.rank_master_id),
        initial_rank: person?.initial_rank ?? '',
        joining_date: person?.joining_date ?? '',
        promotion_date: person?.promotion_date ?? '',
        district_id: idValue(person?.district_id),
        unit_id: idValue(person?.unit_id),
    };
}

/** Starting values for a new coach, taken from the member when there is one. */
export function newCoachFormData(member?: PrefillMember | null): CoachFormData {
    return {
        ...personFormData(member),
        member_id: member?.member_id ?? null,
        tier_master_id: '',
        nis_master_id: '',
        coach_status: 'ACTIVE',
        bio: '',
    };
}

export function savedCoachFormData(coach: EditableCoach): CoachFormData {
    return {
        ...personFormData(coach),
        tier_master_id: idValue(coach.tier_master_id),
        nis_master_id: idValue(coach.nis_master_id),
        coach_status: coach.coach_status,
        bio: coach.bio ?? '',
    };
}
