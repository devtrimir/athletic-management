import { Head, setLayoutProps } from '@inertiajs/react';
import InchargeMediaListController from '@/actions/App/Http/Controllers/Api/V1/InchargeMediaController';
import InchargeController from '@/actions/App/Http/Controllers/InchargeController';
import InchargeMediaController from '@/actions/App/Http/Controllers/InchargeMediaController';
import InchargePromotionController from '@/actions/App/Http/Controllers/InchargePromotionController';
import { store as storeInchargeStatus } from '@/actions/App/Http/Controllers/InchargeStatusController';
import { PromotionsTab } from '@/components/coaches/show/promotions/promotions-tab';
import { InchargeAchievementsTab } from '@/components/incharges/show/achievements/achievements-tab';
import { InchargeIdentityCard } from '@/components/incharges/show/incharge-identity-card';
import { InchargeProfileHeader } from '@/components/incharges/show/incharge-profile-header';
import { InchargeTabList } from '@/components/incharges/show/incharge-tab-list';
import { InchargeOverviewTab } from '@/components/incharges/show/overview-tab';
import type { InchargeShowProps } from '@/components/incharges/show/page-props';
import { InchargeSpecialAchievementsTab } from '@/components/incharges/show/special-achievements-tab';
import { InchargeTeamsTab } from '@/components/incharges/show/teams-tab';
import { MediaTab } from '@/components/members/media/media-tab';
import { ChangeLog } from '@/components/shared/change-log/change-log';
import { ServiceStatusTab } from '@/components/shared/service-status/service-status-tab';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';

export default function InchargesShow({
    incharge,
    activeTab,
    summary,
    achievements,
    assignments,
    auditLog,
    auditLogEndpoint,
    specialAchievements,
    achievement_levels = [],
    sports = [],
    ranks = [],
    promotions = [],
    statusHistory,
    media,
    mediaPermissions,
}: InchargeShowProps) {
    const { t } = useTranslation();

    setLayoutProps({
        breadcrumbs: [
            { title: t('Team Prabhari'), href: InchargeController.index.url() },
            { title: incharge.full_name },
        ],
    });

    return (
        <>
            <Head title={incharge.full_name} />

            <div className="space-y-6">
                <InchargeProfileHeader incharge={incharge} />
                <InchargeIdentityCard incharge={incharge} />

                <Tabs value={activeTab === 'profile' ? 'overview' : activeTab}>
                    <InchargeTabList inchargeId={incharge.id} />

                    <TabsContent value="overview">
                        <InchargeOverviewTab
                            incharge={incharge}
                            ranks={ranks}
                            currentTeamsCount={
                                summary?.current_teams_count ?? 0
                            }
                        />
                    </TabsContent>
                    <TabsContent value="achievements">
                        <InchargeAchievementsTab
                            incharge={incharge}
                            data={achievements}
                            options={{ sports, levels: achievement_levels }}
                        />
                    </TabsContent>
                    <TabsContent value="special-achievements">
                        <InchargeSpecialAchievementsTab
                            incharge={incharge}
                            data={specialAchievements}
                        />
                    </TabsContent>
                    <TabsContent value="promotions">
                        <PromotionsTab
                            person={{
                                full_name: incharge.full_name,
                                rank: incharge.rank,
                                promotionDescription: t(
                                    'Record a promotion to a higher rank.',
                                ),
                                urls: {
                                    store: InchargePromotionController.store.url(
                                        incharge.id,
                                    ),
                                    update: (promotion) =>
                                        InchargePromotionController.update.url({
                                            incharge: incharge.id,
                                            promotion,
                                        }),
                                    destroy: (promotion) =>
                                        InchargePromotionController.destroy.url(
                                            {
                                                incharge: incharge.id,
                                                promotion,
                                            },
                                        ),
                                },
                            }}
                            ranks={ranks}
                            promotions={promotions}
                        />
                    </TabsContent>
                    <TabsContent value="media">
                        {media && (
                            <MediaTab
                                key={incharge.id}
                                urls={{
                                    list: InchargeMediaListController.url(
                                        incharge.id,
                                    ),
                                    upload: InchargeMediaController.store.url(
                                        incharge.id,
                                    ),
                                    download: (ids) =>
                                        InchargeMediaController.download.url(
                                            incharge.id,
                                            { query: { ids } },
                                        ),
                                }}
                                canUpload={mediaPermissions?.upload ?? false}
                                canDelete={mediaPermissions?.delete ?? false}
                                initialMedia={media}
                            />
                        )}
                    </TabsContent>
                    <TabsContent value="status">
                        <ServiceStatusTab
                            module="incharges"
                            currentStatus={incharge.status}
                            saveUrl={storeInchargeStatus.url(incharge.id)}
                            statusHistory={statusHistory}
                        />
                    </TabsContent>
                    <TabsContent value="teams">
                        <InchargeTeamsTab assignments={assignments} />
                    </TabsContent>
                    <TabsContent value="changelog">
                        <ChangeLog
                            entries={auditLog}
                            primaryEntity="Incharge"
                            storageKey="incharge-changelog-view"
                            endpoint={auditLogEndpoint}
                        />
                    </TabsContent>
                </Tabs>
            </div>
        </>
    );
}
