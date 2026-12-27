import type { CoachFormData, EditableCoach, PrefillMember } from './types';

/** Connects the save button of the FormActionBar to the form. */
export const COACH_FORM_ID = 'coach-form';

function idValue(id: number | null | undefined): string {
    return String(id ?? '');
}

/** Starting values for a new coach, taken from the member when there is one. */
export function newCoachFormData(member?: PrefillMember | null): CoachFormData {
    return {
        member_id: member?.member_id ?? null,
        full_name: member?.full_name ?? '',
        pno: member?.pno ?? '',
        mobile: member?.mobile ?? '',
        blood_group: member?.blood_group ?? '',
        rank_master_id: idValue(member?.rank_master_id),
        tier_master_id: '',
        nis_master_id: '',
        district_id: idValue(member?.district_id),
        unit_id: idValue(member?.unit_id),
        email: '',
        gender: member?.gender ?? '',
        date_of_birth: member?.date_of_birth ?? '',
        coach_status: 'ACTIVE',
        bio: '',
        address: '',
    };
}

export function savedCoachFormData(coach: EditableCoach): CoachFormData {
    return {
        full_name: coach.full_name,
        pno: coach.pno ?? '',
        mobile: coach.mobile ?? '',
        blood_group: coach.blood_group ?? '',
        rank_master_id: idValue(coach.rank_master_id),
        tier_master_id: idValue(coach.tier_master_id),
        nis_master_id: idValue(coach.nis_master_id),
        district_id: idValue(coach.district_id),
        unit_id: idValue(coach.unit_id),
        email: coach.email ?? '',
        gender: coach.gender ?? '',
        date_of_birth: coach.date_of_birth ?? '',
        coach_status: coach.coach_status,
        bio: coach.bio ?? '',
        address: coach.address ?? '',
    };
}
