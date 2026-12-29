import { Head } from '@inertiajs/react';
import InchargeController from '@/actions/App/Http/Controllers/InchargeController';
import { AchievementsSection } from '@/components/incharges/print/achievements-section';
import { OverviewSection } from '@/components/incharges/print/overview-section';
import {
    ALL_SECTIONS,
    PRINT_SECTIONS,
} from '@/components/incharges/print/print-sections';
import { SpecialAchievementsSection } from '@/components/incharges/print/special-achievements-section';
import { TeamsSection } from '@/components/incharges/print/teams-section';
import type { InchargePrintProps } from '@/components/incharges/print/types';
import { PromotionsSection } from '@/components/members/print/sections/promotions-section';
import { StatusSection } from '@/components/members/print/sections/status-section';
import {
    PrintOptions,
    PrintSectionChoices,
} from '@/components/print/profile/print-options';
import { ProfilePrintSheet } from '@/components/print/profile/profile-print-sheet';
import { usePrintSections } from '@/components/print/profile/use-print-sections';
import { useTranslation } from '@/hooks/use-translation';

export default function InchargePrintPreview({
    incharge,
    assignments,
    achievements,
    specialAchievements,
    promotions,
    statusHistory,
    ranks,
}: InchargePrintProps) {
    const { t } = useTranslation();
    const sections = usePrintSections(ALL_SECTIONS);
    const { isSelected } = sections;

    return (
        <>
            <Head title={`${incharge.full_name} - ${t('Print preview')}`} />

            <ProfilePrintSheet
                title={t('Team prabhari profile record')}
                breadcrumb={`${t('Team Prabhari')} / ${incharge.full_name}`}
                backUrl={InchargeController.show.url(incharge)}
                options={
                    <PrintOptions>
                        <PrintSectionChoices
                            sections={PRINT_SECTIONS.map(({ key, label }) => ({
                                key,
                                label: t(label),
                            }))}
                            choice={sections}
                        />
                    </PrintOptions>
                }
            >
                {isSelected('overview') && (
                    <OverviewSection incharge={incharge} ranks={ranks} />
                )}
                {isSelected('teams') && (
                    <TeamsSection assignments={assignments} />
                )}
                {isSelected('achievements') && (
                    <AchievementsSection records={achievements.records} />
                )}
                {isSelected('specialAchievements') && (
                    <SpecialAchievementsSection
                        records={specialAchievements.records}
                    />
                )}
                {isSelected('promotions') && (
                    <PromotionsSection promotions={promotions} ranks={ranks} />
                )}
                {isSelected('status') && (
                    <StatusSection entries={statusHistory} />
                )}
            </ProfilePrintSheet>
        </>
    );
}
