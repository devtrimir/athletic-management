import { Deferred, Head, setLayoutProps } from '@inertiajs/react';
import CoachMediaListController from '@/actions/App/Http/Controllers/Api/V1/CoachMediaController';
import { index as coachesIndex } from '@/actions/App/Http/Controllers/CoachController';
import CoachMediaController from '@/actions/App/Http/Controllers/CoachMediaController';
import CoachPromotionController from '@/actions/App/Http/Controllers/CoachPromotionController';
import { store as storeCoachStatus } from '@/actions/App/Http/Controllers/CoachStatusController';
import { CoachAchievementsTab } from '@/components/coaches/show/achievements/achievements-tab';
import { CoachAssignmentsTab } from '@/components/coaches/show/assignments-tab';
import { CoachCertificationsTab } from '@/components/coaches/show/certifications/certifications-tab';
import { CoachIdentityCard } from '@/components/coaches/show/coach-identity-card';
import { CoachProfileHeader } from '@/components/coaches/show/coach-profile-header';
import { CoachTabList } from '@/components/coaches/show/coach-tab-list';
import { CoachOverviewTab } from '@/components/coaches/show/overview-tab';
import type { CoachShowProps } from '@/components/coaches/show/page-props';
import { PromotionsTab } from '@/components/coaches/show/promotions/promotions-tab';
import { CoachSportsTab } from '@/components/coaches/show/sports/sports-tab';
import { COACH_SHOW_TABS } from '@/components/coaches/show/tab-links';
import { CoachSpecialAchievementsTab } from '@/components/coaches/special-achievements-tab';
import { MediaTab } from '@/components/members/media/media-tab';
import { ChangeLog } from '@/components/shared/change-log/change-log';
import { ServiceStatusTab } from '@/components/shared/service-status/service-status-tab';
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
    media,
    mediaPermissions,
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
                        <PromotionsTab
                            person={{
                                full_name: coach.full_name,
                                rank:
                                    coach.rank_master?.code ??
                                    coach.rank_master?.name ??
                                    null,
                                promotionDescription: t(
                                    'Promote coach to a higher rank based on verified tournament achievements.',
                                ),
                                urls: {
                                    store: CoachPromotionController.store.url(
                                        coach.id,
                                    ),
                                    update: (promotion) =>
                                        CoachPromotionController.update.url({
                                            coach: coach.id,
                                            promotion,
                                        }),
                                    destroy: (promotion) =>
                                        CoachPromotionController.destroy.url({
                                            coach: coach.id,
                                            promotion,
                                        }),
                                },
                            }}
                            ranks={ranks}
                            promotions={coach.promotions ?? []}
                            evidenceSessions={rewardEvidenceOptions}
                        />
                    </TabsContent>
                    <TabsContent value="media">
                        {media && (
                            <MediaTab
                                key={coach.id}
                                urls={{
                                    list: CoachMediaListController.url(
                                        coach.id,
                                    ),
                                    upload: CoachMediaController.store.url(
                                        coach.id,
                                    ),
                                    download: (ids) =>
                                        CoachMediaController.download.url(
                                            coach.id,
                                            { query: { ids } },
                                        ),
                                }}
                                canUpload={mediaPermissions?.upload ?? false}
                                canDelete={mediaPermissions?.delete ?? false}
                                initialMedia={media}
                            />
                        )}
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
                        <ServiceStatusTab
                            module="coaches"
                            currentStatus={coach.coach_status ?? 'ACTIVE'}
                            saveUrl={storeCoachStatus.url(coach)}
                            statusHistory={statusHistory}
                        />
                    </TabsContent>
                </Tabs>
            </div>
        </>
    );
}
