import {
    Deferred,
    Head,
    router,
    setLayoutProps,
    usePage,
} from '@inertiajs/react';
import MemberMediaListController from '@/actions/App/Http/Controllers/Api/V1/MemberMediaController';
import MemberMediaController from '@/actions/App/Http/Controllers/MemberMediaController';
import { AliasInlineForm } from '@/components/members/alias-inline-form';
import { MediaTab } from '@/components/members/media/media-tab';
import { MemberTeamsTab } from '@/components/members/member-teams-tab';
import { MemberPerformanceTab } from '@/components/members/performance/member-performance-tab';
import { AchievementsTab } from '@/components/members/show/achievements/achievements-tab';
import { ArchivedMemberNotice } from '@/components/members/show/archived-member-notice';
import {
    memberStatusScope,
    membersBackLink,
} from '@/components/members/show/back-link';
import { ExternalCoachingTab } from '@/components/members/show/external-coaching/external-coaching-tab';
import { MemberIdentityCard } from '@/components/members/show/member-identity-card';
import { MemberProfileHeader } from '@/components/members/show/member-profile-header';
import { MemberTabList } from '@/components/members/show/member-tab-list';
import { OverviewTab } from '@/components/members/show/overview-tab';
import type { MemberShowProps } from '@/components/members/show/page-props';
import { PromotionsTab } from '@/components/members/show/promotions/promotions-tab';
import { StatusHistoryTab } from '@/components/members/show/status-history-tab';
import { MEMBER_SHOW_TABS } from '@/components/members/show/tab-links';
import { SpecialAchievementsTab } from '@/components/members/special-achievements-tab';
import { ChangeLog } from '@/components/shared/change-log/change-log';
import { TabSkeleton } from '@/components/shared/tab-skeleton';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';

export default function MembersShow({
    member,
    linkedCoach,
    activeTab: activeTabProp = 'overview',
    statusHistory,
    aliases,
    memberTeams,
    participations,
    achievementsData,
    promotions,
    specialAchievements,
    performance,
    externalCoaching,
    auditLog,
    media,
    sessions = [],
    sports = [],
    tiers = [],
    gameLevels = [],
    tournaments = [],
    events = [],
    eventTeams,
    ranks = [],
}: MemberShowProps) {
    const { t } = useTranslation();
    const page = usePage();
    const permissions = page.props.auth.permissions;
    const activeTab = MEMBER_SHOW_TABS.includes(activeTabProp)
        ? activeTabProp
        : 'overview';
    const isArchived = Boolean(member.deleted_at);
    const statusScope = memberStatusScope(page.url, isArchived);
    const backLink = membersBackLink(statusScope, isArchived, t);

    setLayoutProps({ breadcrumbs: [backLink, { title: member.full_name }] });

    return (
        <>
            <Head title={member.full_name} />

            <div className="space-y-6">
                <MemberProfileHeader
                    member={member}
                    linkedCoach={linkedCoach}
                    ranks={ranks}
                    backUrl={backLink.href}
                    canDeleteMember={permissions.includes('members.delete')}
                    canRestoreMember={[
                        'members.restore',
                        'members.delete',
                        'members.update',
                    ].some((permission) => permissions.includes(permission))}
                />

                <MemberIdentityCard member={member} linkedCoach={linkedCoach} />

                {member.deleted_at && <ArchivedMemberNotice />}

                <Tabs value={activeTab}>
                    <MemberTabList member={member} statusScope={statusScope} />

                    <TabsContent value="overview">
                        <OverviewTab member={member} ranks={ranks} />
                    </TabsContent>
                    <TabsContent value="aliases">
                        <div className="rounded-xl border bg-card p-6">
                            <Deferred
                                data="aliases"
                                fallback={
                                    <TabSkeleton rowClassName="h-8 w-full" />
                                }
                            >
                                <AliasInlineForm
                                    member={member}
                                    aliases={aliases}
                                />
                            </Deferred>
                        </div>
                    </TabsContent>
                    <TabsContent value="teams">
                        <Deferred
                            data="memberTeams"
                            fallback={
                                <TabSkeleton
                                    rows={2}
                                    className="space-y-2 rounded-xl border bg-card p-4"
                                    rowClassName="h-10 w-full"
                                />
                            }
                        >
                            <MemberTeamsTab teams={memberTeams} />
                        </Deferred>
                    </TabsContent>
                    <TabsContent value="events">
                        <AchievementsTab
                            member={member}
                            participations={participations}
                            achievementsData={achievementsData}
                            promotions={promotions}
                            canAddAchievement={permissions.includes(
                                'members.manageBenefits',
                            )}
                            canEditRecords={
                                !isArchived &&
                                permissions.includes('tournaments.update')
                            }
                            quickAddOptions={{
                                sessions,
                                sports,
                                tiers,
                                gameLevels,
                                tournaments,
                                events,
                                eventTeams,
                            }}
                        />
                    </TabsContent>
                    <TabsContent value="performance">
                        <Deferred data="performance" fallback={<TabSkeleton />}>
                            <MemberPerformanceTab performance={performance} />
                        </Deferred>
                    </TabsContent>
                    <TabsContent value="external-coaching">
                        <Deferred
                            data="externalCoaching"
                            fallback={<TabSkeleton />}
                        >
                            <ExternalCoachingTab
                                memberId={member.id}
                                canReview={permissions.includes(
                                    'external-training-attendances.review',
                                )}
                                data={externalCoaching}
                            />
                        </Deferred>
                    </TabsContent>
                    <TabsContent value="special-achievements">
                        <Deferred
                            data="specialAchievements"
                            fallback={<TabSkeleton />}
                        >
                            <SpecialAchievementsTab
                                member={member}
                                data={specialAchievements}
                            />
                        </Deferred>
                    </TabsContent>
                    <TabsContent value="promotions">
                        <Deferred data="promotions" fallback={<TabSkeleton />}>
                            <PromotionsTab
                                memberId={member.id}
                                memberRank={member.rank}
                                ranks={ranks}
                                promotions={promotions ?? []}
                                sources={{
                                    participations: participations ?? [],
                                    achievements:
                                        achievementsData?.achievements ?? [],
                                }}
                                onSaved={() => router.reload()}
                            />
                        </Deferred>
                    </TabsContent>
                    <TabsContent value="changelog">
                        <ChangeLog
                            entries={auditLog}
                            primaryEntity="Member"
                            storageKey="member-changelog-view"
                        />
                    </TabsContent>
                    <TabsContent value="media">
                        {media && (
                            <MediaTab
                                key={member.id}
                                urls={{
                                    list: MemberMediaListController.url(
                                        member.id,
                                    ),
                                    upload: MemberMediaController.store.url(
                                        member.id,
                                    ),
                                    download: (ids) =>
                                        MemberMediaController.download.url(
                                            member.id,
                                            { query: { ids } },
                                        ),
                                }}
                                hasTournamentPhotos
                                canUpload={
                                    !isArchived &&
                                    permissions.includes('media.upload')
                                }
                                canDelete={permissions.includes('media.delete')}
                                initialMedia={media}
                            />
                        )}
                    </TabsContent>
                    <TabsContent value="status">
                        <StatusHistoryTab
                            member={member}
                            statusHistory={statusHistory}
                        />
                    </TabsContent>
                </Tabs>
            </div>
        </>
    );
}
