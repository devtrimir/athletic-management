import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { MemberPrintSheet } from '@/components/members/print/member-print-sheet';
import { PrintOptions } from '@/components/members/print/print-options';
import { DEFAULT_SECTIONS } from '@/components/members/print/print-sections';
import type { SectionKey } from '@/components/members/print/print-sections';
import { AchievementsSection } from '@/components/members/print/sections/achievements-section';
import { ContactSection } from '@/components/members/print/sections/contact-section';
import { ExternalCoachingSection } from '@/components/members/print/sections/external-coaching-section';
import { IdentitySection } from '@/components/members/print/sections/identity-section';
import { PromotionsSection } from '@/components/members/print/sections/promotions-section';
import { ServiceSection } from '@/components/members/print/sections/service-section';
import { SpecialAchievementsSection } from '@/components/members/print/sections/special-achievements-section';
import { SportsSection } from '@/components/members/print/sections/sports-section';
import { StatusSection } from '@/components/members/print/sections/status-section';
import { TeamsSection } from '@/components/members/print/sections/teams-section';
import { TimelineSection } from '@/components/members/print/sections/timeline-section';
import type { MemberPrintPreviewProps } from '@/components/members/print/types';
import { usePrintText } from '@/components/members/print/use-print-text';

export default function PrintPreview({
    member,
    statusHistory = [],
    memberTeams = [],
    achievements = [],
    specialAchievements,
    externalCoaching,
    promotions = [],
    auditLog = [],
    ranks = [],
}: MemberPrintPreviewProps) {
    const { text } = usePrintText();
    const [selectedSections, setSelectedSections] =
        useState<SectionKey[]>(DEFAULT_SECTIONS);
    const isSelected = (section: SectionKey) =>
        selectedSections.includes(section);

    function toggleSection(section: SectionKey): void {
        setSelectedSections((current) =>
            current.includes(section)
                ? current.filter((item) => item !== section)
                : [...current, section],
        );
    }

    return (
        <>
            <Head title={`${member.full_name} - ${text('Print preview')}`} />
            <MemberPrintSheet
                member={member}
                options={
                    <PrintOptions
                        selectedSections={selectedSections}
                        onToggleSection={toggleSection}
                    />
                }
            >
                {isSelected('identity') && (
                    <IdentitySection member={member} teams={memberTeams} />
                )}
                {isSelected('contact') && <ContactSection member={member} />}
                {isSelected('service') && (
                    <ServiceSection member={member} ranks={ranks} />
                )}
                {isSelected('sports') && <SportsSection member={member} />}
                {isSelected('teams') && <TeamsSection teams={memberTeams} />}
                {isSelected('externalCoaching') && (
                    <ExternalCoachingSection
                        assignments={externalCoaching?.assignments ?? []}
                    />
                )}
                {isSelected('achievements') && (
                    <AchievementsSection achievements={achievements} />
                )}
                {isSelected('specialAchievements') && (
                    <SpecialAchievementsSection
                        records={specialAchievements?.records ?? []}
                    />
                )}
                {isSelected('promotions') && (
                    <PromotionsSection promotions={promotions} ranks={ranks} />
                )}
                {isSelected('timeline') && (
                    <TimelineSection entries={auditLog} />
                )}
                {isSelected('status') && (
                    <StatusSection entries={statusHistory} />
                )}
            </MemberPrintSheet>
        </>
    );
}
