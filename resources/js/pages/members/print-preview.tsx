import { Head } from '@inertiajs/react';
import MemberController from '@/actions/App/Http/Controllers/MemberController';
import { MemberPrintOptions } from '@/components/members/print/member-print-options';
import { DEFAULT_SECTIONS } from '@/components/members/print/print-sections';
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
import { ProfilePrintSheet } from '@/components/print/profile/profile-print-sheet';
import { usePrintSections } from '@/components/print/profile/use-print-sections';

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
    const { t, text } = usePrintText();
    const sections = usePrintSections(DEFAULT_SECTIONS);
    const { isSelected } = sections;

    return (
        <>
            <Head title={`${member.full_name} - ${text('Print preview')}`} />
            <ProfilePrintSheet
                title={text('Member profile record')}
                breadcrumb={`${t('Members')} / ${member.full_name}`}
                backUrl={MemberController.show.url(member)}
                options={<MemberPrintOptions choice={sections} />}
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
            </ProfilePrintSheet>
        </>
    );
}
