import {
    Deferred,
    Head,
    router,
    setLayoutProps,
    usePage,
} from '@inertiajs/react';
import { RotateCcw } from 'lucide-react';
import { useMemo } from 'react';
import type { ComponentProps } from 'react';
import { index as membersIndex } from '@/actions/App/Http/Controllers/MemberController';
import { AliasInlineForm } from '@/components/members/alias-inline-form';
import { MemberMediaTab } from '@/components/members/member-media-tab';
import { MemberPerformanceTab } from '@/components/members/member-performance-tab';
import type { MemberPerformanceData } from '@/components/members/member-performance-tab';
import { MemberTeamsTab } from '@/components/members/member-teams-tab';
import type { MemberTeamRow } from '@/components/members/member-teams-tab';
import { AchievementsTab } from '@/components/members/show/achievements/achievements-tab';
import type {
    AchievementsData,
    ParticipationGroup,
    PromotionRow,
} from '@/components/members/show/achievements/types';
import { ExternalCoachingTab } from '@/components/members/show/external-coaching-tab';
import { MemberIdentityCard } from '@/components/members/show/member-identity-card';
import { MemberProfileHeader } from '@/components/members/show/member-profile-header';
import { MemberTabList } from '@/components/members/show/member-tab-list';
import { OverviewTab } from '@/components/members/show/overview-tab';
import { PromotionsTab } from '@/components/members/show/promotions/promotions-tab';
import type { QuickAddOptions } from '@/components/members/show/quick-add/types';
import { StatusHistoryTab } from '@/components/members/show/status-history-tab';
import { MEMBER_SHOW_TABS } from '@/components/members/show/tab-links';
import type { MemberShowTab } from '@/components/members/show/tab-links';
import { TabSkeleton } from '@/components/members/show/tab-skeleton';
import type {
    Alias,
    ExternalCoachingData,
    LinkedCoach,
    Member,
    StatusEntry,
} from '@/components/members/show/types';
import { SpecialAchievementsTab } from '@/components/members/special-achievements-tab';
import { ChangeLog } from '@/components/shared/change-log';
import type { AuditEntry } from '@/components/shared/change-log';
import type { SpecialAchievementsData } from '@/components/shared/special-achievements/types';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';

type Props = {
    member: Member;
    linkedCoach?: LinkedCoach | null;
    activeTab?: MemberShowTab;
    statusHistory?: StatusEntry[];
    aliases?: Alias[];
    memberTeams?: MemberTeamRow[];
    participations?: ParticipationGroup[];
    achievementsData?: AchievementsData;
    promotions?: PromotionRow[];
    specialAchievements?: SpecialAchievementsData;
    performance?: MemberPerformanceData;
    externalCoaching?: ExternalCoachingData;
    auditLog?: AuditEntry[];
    media?: ComponentProps<typeof MemberMediaTab>['initialData'];
    ranks?: RankOption[];
} & Partial<QuickAddOptions>;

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
}: Props) {
    const { t } = useTranslation();
    const page = usePage();
    const permissions = page.props.auth.permissions;
    const activeTab = MEMBER_SHOW_TABS.includes(activeTabProp)
        ? activeTabProp
        : 'overview';
    const isArchived = Boolean(member.deleted_at);
    const fromScope = useMemo(() => {
        const query = page.url.split('?')[1]?.split('#')[0] ?? '';
        const params = new URLSearchParams(query);

        return (
            params.get('status_scope') ||
            params.get('filter[status_scope]') ||
            params.get('from') ||
            (isArchived ? 'archived' : null)
        );
    }, [page.url, isArchived]);

    const backUrl = useMemo(() => {
        if (fromScope === 'archived' || isArchived) {
            return membersIndex.url({
                query: { 'filter[status_scope]': 'archived' },
            });
        }

        if (fromScope === 'inactive') {
            return membersIndex.url({
                query: { 'filter[status_scope]': 'inactive' },
            });
        }

        return membersIndex.url();
    }, [fromScope, isArchived]);

    setLayoutProps({
        breadcrumbs: [
            {
                title:
                    isArchived || fromScope === 'archived'
                        ? t('Archived members')
                        : t('Members'),
                href: backUrl,
            },
            { title: member.full_name },
        ],
    });

    return (
        <>
            <Head title={member.full_name} />

            <div className="space-y-6">
                <MemberProfileHeader
                    member={member}
                    linkedCoach={linkedCoach}
                    ranks={ranks}
                    backUrl={backUrl}
                    canDeleteMember={permissions.includes('members.delete')}
                    canRestoreMember={[
                        'members.restore',
                        'members.delete',
                        'members.update',
                    ].some((permission) => permissions.includes(permission))}
                />

                <MemberIdentityCard member={member} linkedCoach={linkedCoach} />

                {member.deleted_at && (
                    <div className="flex items-center gap-2.5 rounded-lg border border-amber-300 bg-amber-50/90 p-3.5 text-sm text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200">
                        <RotateCcw className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
                        <div>
                            <span className="font-semibold">
                                {t('Archived Member Record')}:
                            </span>{' '}
                            <span>
                                {t(
                                    'This member is archived (deleted) and has been decoupled from active rosters.',
                                )}
                            </span>
                        </div>
                    </div>
                )}

                <Tabs value={activeTab}>
                    <MemberTabList member={member} statusScope={fromScope} />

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
                            <ExternalCoachingTab data={externalCoaching} />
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
                        <MemberMediaTab
                            memberId={member.id}
                            canDelete={permissions.includes('media.delete')}
                            initialData={media}
                        />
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
