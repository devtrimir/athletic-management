import type { RosterMember } from './types';

/** The English name, or null when it is missing or the same as the main name. */
export function memberEnglishName(member: RosterMember): string | null {
    const englishName = member.full_name_normalized?.trim();

    return englishName && englishName !== member.full_name ? englishName : null;
}

export function memberPostingLocation(member: RosterMember | null): string {
    return member?.posting_district?.name ?? member?.current_unit?.name ?? '';
}

/** Event, weight and position on one line, for the roster tables. */
export function memberProfileSummary(member: RosterMember | null): string {
    const profile = member?.playable_profile;

    return (
        [profile?.sport_event, profile?.weight, profile?.position]
            .map((value) => String(value ?? '').trim())
            .filter(Boolean)
            .join(' / ') || '—'
    );
}

/** The same details as separate labelled items. */
export function memberProfileDetails(member: RosterMember): string[] {
    const profile = member.playable_profile;

    return [
        profile?.sport_event ? `Event: ${profile.sport_event}` : null,
        profile?.weight ? `Weight: ${profile.weight}` : null,
        profile?.position ? `Pos: ${profile.position}` : null,
    ].filter((item): item is string => item !== null);
}
