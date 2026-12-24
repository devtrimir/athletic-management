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

function kindLabel(kind: 'team' | 'individual', t: Translate): string {
    return kind === 'team' ? t('Team') : t('Individual');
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
        kindLabel(achievement.event_kind, t),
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
        achievement.event_type ? kindLabel(achievement.event_type, t) : null,
        achievement.competition_details,
        formatDate(achievement.event_date),
        achievement.venue,
    ];
}

/** Achievements after and before recruitment, then the rest; empty groups are left out. */
export function achievementsByPeriod(
    achievements: LegacyPlayingAchievement[],
    t: Translate,
) {
    const post = achievements.filter((a) => a.period === 'POST_RECRUITMENT');
    const pre = achievements.filter((a) => a.period === 'PRE_RECRUITMENT');
    const other = achievements.filter(
        (a) => !post.includes(a) && !pre.includes(a),
    );

    return [
        { label: t('Post-recruitment'), achievements: post },
        { label: t('Pre-recruitment'), achievements: pre },
        { label: t('Other'), achievements: other },
    ].filter((group) => group.achievements.length > 0);
}
