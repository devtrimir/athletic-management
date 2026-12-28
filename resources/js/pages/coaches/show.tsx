import { Deferred, Head, setLayoutProps } from '@inertiajs/react';
import { index as coachesIndex } from '@/actions/App/Http/Controllers/CoachController';
import { CoachAchievementsTab } from '@/components/coaches/show/achievements/achievements-tab';
import { CoachAssignmentsTab } from '@/components/coaches/show/assignments-tab';
import { CoachCertificationsTab } from '@/components/coaches/show/certifications/certifications-tab';
import { CoachIdentityCard } from '@/components/coaches/show/coach-identity-card';
import { CoachProfileHeader } from '@/components/coaches/show/coach-profile-header';
import { CoachTabList } from '@/components/coaches/show/coach-tab-list';
import { CoachOverviewTab } from '@/components/coaches/show/overview-tab';
import type { CoachShowProps } from '@/components/coaches/show/page-props';
import { CoachPromotionsTab } from '@/components/coaches/show/promotions/promotions-tab';
import { CoachSportsTab } from '@/components/coaches/show/sports/sports-tab';
import { CoachStatusHistoryTab } from '@/components/coaches/show/status-history-tab';
import { COACH_SHOW_TABS } from '@/components/coaches/show/tab-links';
import { CoachSpecialAchievementsTab } from '@/components/coaches/special-achievements-tab';
import { ChangeLog } from '@/components/shared/change-log/change-log';
import { TabSkeleton } from '@/components/shared/tab-skeleton';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';

export default function CoachesShow({
    coach,
    activeTab: activeTabProp = 'overview',
    coachTeams,
    statusHistory,
    auditLog,
    sports = [],
    active_team_sports = [],
    tiers = [],
    ranks = [],
    coachAchievements,
    rewardEvidenceOptions = [],
    specialAchievements,
    playingAchievements,
}: CoachShowProps) {
    const { t } = useTranslation();
    const activeTab = COACH_SHOW_TABS.includes(activeTabProp)
        ? activeTabProp
        : 'overview';

    setLayoutProps({
        breadcrumbs: [
            { title: t('Coaches'), href: coachesIndex.url() },
            { title: coach.full_name },
        ],
    });

    return (
        <>
            <Head title={coach.full_name} />

            <div className="space-y-6">
                <CoachProfileHeader coach={coach} />
                <CoachIdentityCard coach={coach} />

                <Tabs value={activeTab}>
                    <CoachTabList coachId={coach.id} />

                    <TabsContent value="overview">
                        <CoachOverviewTab coach={coach} ranks={ranks} />
                    </TabsContent>
                    <TabsContent value="assignments">
                        <CoachAssignmentsTab assignments={coachTeams} />
                    </TabsContent>
                    <TabsContent value="sports">
                        <CoachSportsTab
                            coachId={coach.id}
                            sports={coach.sports ?? []}
                            sportOptions={sports}
                            tiers={tiers}
                            activeTeams={active_team_sports}
                        />
                    </TabsContent>
                    <TabsContent value="certifications">
                        <CoachCertificationsTab
                            coachId={coach.id}
                            certifications={coach.certifications ?? []}
                        />
                    </TabsContent>
                    <TabsContent value="achievements">
                        <CoachAchievementsTab
                            coach={coach}
                            achievements={coachAchievements}
                            playingAchievements={playingAchievements}
                            ranks={ranks}
                        />
                    </TabsContent>
                    <TabsContent value="special-achievements">
                        <Deferred
                            data="specialAchievements"
                            fallback={<TabSkeleton />}
                        >
                            <CoachSpecialAchievementsTab
                                coach={coach}
                                data={specialAchievements}
                            />
                        </Deferred>
                    </TabsContent>
                    <TabsContent value="promotions">
                        <CoachPromotionsTab
                            coach={coach}
                            ranks={ranks}
                            promotions={coach.promotions ?? []}
                            evidenceSessions={rewardEvidenceOptions}
                        />
                    </TabsContent>
                    <TabsContent value="media">
                        <div className="rounded-xl border bg-card p-6">
                            <h3 className="text-sm font-medium">
                                {t('Media')}
                            </h3>
                            <p className="mt-2 text-sm text-muted-foreground">
                                {t('No media files recorded yet.')}
                            </p>
                        </div>
                    </TabsContent>
                    <TabsContent value="changelog">
                        <Deferred
                            data="auditLog"
                            fallback={
                                <TabSkeleton rowClassName="h-14 w-full" />
                            }
                        >
                            <ChangeLog
                                entries={auditLog}
                                primaryEntity="Coach"
                                storageKey="coach-changelog-view"
                            />
                        </Deferred>
                    </TabsContent>
                    <TabsContent value="status">
                        <CoachStatusHistoryTab
                            coach={coach}
                            statusHistory={statusHistory}
                        />
                    </TabsContent>
                </Tabs>
            </div>
        </>
    );
}
