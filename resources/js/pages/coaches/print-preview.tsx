import { Head, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import CoachController from '@/actions/App/Http/Controllers/CoachController';
import {
    CoachAchievementsSection,
    CoachAssignmentsSection,
    CoachCertificationsSection,
    CoachPlayingAchievementsSection,
    CoachPrintOptions,
    CoachProfileSection,
    CoachPromotionsSection,
    CoachServiceSection,
    CoachSpecialAchievementsSection,
    CoachSportsSection,
    CoachStatusSection,
    DEFAULT_SECTIONS,
} from '@/components/coaches/print';
import type { CoachPrintPreviewProps } from '@/components/coaches/print';
import { ProfilePrintSheet } from '@/components/print/profile/profile-print-sheet';
import { usePrintSections } from '@/components/print/profile/use-print-sections';
import { useTranslation } from '@/hooks/use-translation';
import { todayIsoDate } from '@/lib/dates';

export default function CoachPrintPreview({
    coach,
    coachTeams = [],
    statusHistory = [],
    coachAchievements,
    specialAchievements,
    playingAchievements,
    ranks = [],
}: CoachPrintPreviewProps) {
    const { t } = useTranslation();
    const { locale = 'en' } = usePage().props as { locale?: string };
    const sectionChoice = usePrintSections(DEFAULT_SECTIONS);
    const { isSelected: enabled } = sectionChoice;
    const [showPromotionPlayers, setShowPromotionPlayers] = useState(true);

    const filename = useMemo(() => {
        const safeName = coach.full_name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');
        const date = todayIsoDate();

        return `uppscb-coach-${safeName || coach.id}-${coach.pno || 'no-pno'}-${date}`;
    }, [coach.full_name, coach.id, coach.pno]);

    const sports = coach.sports ?? [];
    const certifications = coach.certifications ?? [];
    const promotions = coach.promotions ?? [];

    return (
        <>
            <Head title={`${coach.full_name} - ${t('Print preview')}`} />

            <ProfilePrintSheet
                title={t('Coach profile record')}
                breadcrumb={`${t('Coaches')} / ${coach.full_name}`}
                backUrl={CoachController.show.url(coach)}
                fileName={filename}
                options={
                    <CoachPrintOptions
                        choice={sectionChoice}
                        showPlayers={showPromotionPlayers}
                        onToggleShowPlayers={() =>
                            setShowPromotionPlayers((current) => !current)
                        }
                    />
                }
            >
                {enabled('profile') && (
                    <CoachProfileSection coach={coach} t={t} />
                )}

                {enabled('service') && (
                    <CoachServiceSection coach={coach} t={t} />
                )}

                {enabled('sports') && sports.length > 0 && (
                    <CoachSportsSection sports={sports} t={t} />
                )}

                {enabled('assignments') && coachTeams.length > 0 && (
                    <CoachAssignmentsSection coachTeams={coachTeams} t={t} />
                )}

                {enabled('achievements') &&
                    (coachAchievements?.groups?.length ?? 0) > 0 && (
                        <CoachAchievementsSection
                            coachAchievements={coachAchievements}
                            locale={locale}
                            t={t}
                        />
                    )}

                {enabled('specialAchievements') &&
                    (specialAchievements?.records?.length ?? 0) > 0 && (
                        <CoachSpecialAchievementsSection
                            specialAchievements={specialAchievements}
                            t={t}
                        />
                    )}

                {enabled('playingAchievements') &&
                    (playingAchievements?.records?.length ?? 0) > 0 && (
                        <CoachPlayingAchievementsSection
                            playingAchievements={playingAchievements}
                            locale={locale}
                            t={t}
                        />
                    )}

                {enabled('certifications') && certifications.length > 0 && (
                    <CoachCertificationsSection
                        certifications={certifications}
                        t={t}
                    />
                )}

                {enabled('promotions') && (
                    <CoachPromotionsSection
                        promotions={promotions}
                        ranks={ranks}
                        locale={locale}
                        t={t}
                        showPlayers={showPromotionPlayers}
                    />
                )}

                {enabled('status') && statusHistory.length > 0 && (
                    <CoachStatusSection statusHistory={statusHistory} t={t} />
                )}
            </ProfilePrintSheet>
        </>
    );
}
