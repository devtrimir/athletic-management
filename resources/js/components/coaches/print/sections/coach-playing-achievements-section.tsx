import { PrintSection } from '@/components/print/profile/print-section';
import type {
    MemberPlayingAchievementRecord,
    PlayingAchievementRecord,
    PlayingAchievementsData,
} from '../types';
import { LegacyAchievementsTables } from './playing/legacy-achievements-tables';
import { MemberAchievementsTable } from './playing/member-achievements-table';

export function CoachPlayingAchievementsSection({
    playingAchievements,
    locale,
    t,
}: {
    playingAchievements: PlayingAchievementsData | undefined;
    locale: string;
    t: (key: string) => string;
}) {
    if (!playingAchievements || playingAchievements.records.length === 0) {
        return null;
    }

    const { source, records } = playingAchievements;
    const sourceLabel =
        source === 'member' ? t('Derived from member record') : t('Legacy');

    return (
        <PrintSection
            title={`${t('Playing career achievements')} (${sourceLabel})`}
        >
            {source === 'member' ? (
                <MemberAchievementsTable
                    records={records as MemberPlayingAchievementRecord[]}
                    locale={locale}
                    t={t}
                />
            ) : (
                <LegacyAchievementsTables
                    records={records as PlayingAchievementRecord[]}
                    locale={locale}
                    t={t}
                />
            )}
        </PrintSection>
    );
}
