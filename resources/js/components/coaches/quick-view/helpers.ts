import { teamOrIndividualLabel } from '@/lib/coach';
import { formatDate } from '@/lib/dates';
import type {
    CoachPreview,
    LegacyPlayingAchievement,
    MemberPlayingAchievement,
    PlayingAchievements,
    Translate,
} from './types';

export function teamStatusLabel(data: CoachPreview, t: Translate): string {
    return data.team_activity_status === 'active' ? t('Active') : t('Inactive');
}

export function playingAchievementsTitle(
    source: PlayingAchievements['playing_achievements_source'],
    t: Translate,
): string {
    const origin =
        source === 'member' ? t('Derived from member record') : t('Legacy');

    return `${t('Playing career achievements')} (${origin})`;
}

export function memberAchievementHeadings(t: Translate): string[] {
    return [
        t('Medal'),
        t('Tournament'),
        t('Event'),
        t('Kind'),
        t('Date'),
        t('Venue'),
    ];
}

export function memberAchievementCells(
    achievement: MemberPlayingAchievement,
    t: Translate,
): (string | null)[] {
    return [
        achievement.medal_type,
        [achievement.tournament_name, achievement.tier_code]
            .filter(Boolean)
            .join(' · '),
        achievement.event_name,
        teamOrIndividualLabel(achievement.event_kind, t),
        formatDate(achievement.achieved_on ?? achievement.date_from),
        achievement.venue,
    ];
}

export function legacyAchievementHeadings(t: Translate): string[] {
    return [
        t('Medal'),
        t('Title'),
        t('Level'),
        t('Kind'),
        t('Competition'),
        t('Event date'),
        t('Venue'),
    ];
}

export function legacyAchievementCells(
    achievement: LegacyPlayingAchievement,
    t: Translate,
): (string | null)[] {
    return [
        achievement.medal_type,
        achievement.title,
        achievement.level,
        achievement.event_type
            ? teamOrIndividualLabel(achievement.event_type, t)
            : null,
        achievement.competition_details,
        formatDate(achievement.event_date),
        achievement.venue,
    ];
}
