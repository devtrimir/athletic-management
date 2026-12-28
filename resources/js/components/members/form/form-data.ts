import type {
    EditableMember,
    MemberFormData,
    PlayableSportFormData,
} from './types';

export const EMPTY_PLAYABLE_SPORT: PlayableSportFormData = {
    sport_id: '',
    role: '',
    position: '',
    sport_event: '',
    weight: '',
    notes: '',
};

const EMPTY_MEMBER: MemberFormData = {
    pno: '',
    full_name: '',
    full_name_normalized: '',
    father_name: '',
    rank: '',
    gender: '',
    dob: '',
    joining_date: '',
    mobile: '',
    email: '',
    home_district_id: '',
    other_home_district: '',
    posting_district_id: '',
    current_unit_id: '',
    player_category: '',
    player_level: '',
    blood_group: '',
    caste: '',
    promotion_date: '',
    initial_rank: '',
    home_address: '',
    playable_sports: [EMPTY_PLAYABLE_SPORT],
    sport_event: '',
    other_notes: '',
    team_since: '',
};

function idValue(id: number | null): string {
    return String(id ?? '');
}

function playableSportsFormData(
    member: EditableMember,
): PlayableSportFormData[] {
    if (member.playable_sports.length === 0) {
        return [EMPTY_PLAYABLE_SPORT];
    }

    return member.playable_sports.map(({ id, pivot, ...sport }) => ({
        sport_id: String(id),
        role: sport.role ?? pivot?.role ?? '',
        position: sport.position ?? pivot?.position ?? '',
        sport_event: sport.sport_event ?? pivot?.sport_event ?? '',
        weight: sport.weight ?? pivot?.weight ?? '',
        notes: sport.notes ?? pivot?.notes ?? '',
    }));
}

/** Starting values: empty for a new member, otherwise the saved details. */
export function initialMemberFormData(member?: EditableMember): MemberFormData {
    if (!member) {
        return EMPTY_MEMBER;
    }

    return {
        pno: member.pno ?? '',
        full_name: member.full_name,
        full_name_normalized: member.full_name_normalized ?? '',
        father_name: member.father_name ?? '',
        rank: member.rank ?? '',
        gender: member.gender,
        dob: member.dob ?? '',
        joining_date: member.joining_date ?? '',
        mobile: member.mobile ?? '',
        email: member.email ?? '',
        // A member has a listed home district or a typed one, never both.
        home_district_id: member.other_home_district
            ? ''
            : idValue(member.home_district_id),
        other_home_district: member.other_home_district ?? '',
        posting_district_id: idValue(member.posting_district_id),
        current_unit_id: idValue(member.current_unit_id),
        player_category: member.player_category,
        player_level: member.player_level,
        blood_group: member.blood_group ?? '',
        caste: member.caste ?? '',
        promotion_date: member.promotion_date ?? '',
        initial_rank: member.initial_rank ?? '',
        home_address: member.home_address ?? '',
        playable_sports: playableSportsFormData(member),
        sport_event: '',
        other_notes: member.other_notes ?? '',
        team_since: member.team_since ?? '',
    };
}

export function isEmptySport(sport: PlayableSportFormData): boolean {
    return Object.values(sport).every((value) => !value);
}

/** Request data: rows without a sport are left out and text is trimmed. */
export function memberPayload(data: MemberFormData): MemberFormData {
    return {
        ...data,
        // Sport events are saved per sport, in playable_sports.
        sport_event: '',
        playable_sports: data.playable_sports
            .filter((sport) => sport.sport_id !== '')
            .map((sport) => ({
                sport_id: sport.sport_id,
                role: sport.role.trim(),
                position: sport.position.trim(),
                sport_event: sport.sport_event.trim(),
                weight: sport.weight.trim(),
                notes: sport.notes.trim(),
            })),
    };
}
