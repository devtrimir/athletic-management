import { Head } from '@inertiajs/react';
import InchargeController from '@/actions/App/Http/Controllers/InchargeController';
import { InchargeAchievementsTab } from '@/components/incharges/show/achievements/achievements-tab';
import { InchargeIdentityCard } from '@/components/incharges/show/incharge-identity-card';
import { InchargeProfileHeader } from '@/components/incharges/show/incharge-profile-header';
import { InchargeTabList } from '@/components/incharges/show/incharge-tab-list';
import { InchargeOverviewTab } from '@/components/incharges/show/overview-tab';
import type { InchargeShowProps } from '@/components/incharges/show/page-props';
import { InchargeSpecialAchievementsTab } from '@/components/incharges/show/special-achievements-tab';
import { InchargeTeamsTab } from '@/components/incharges/show/teams-tab';
import { ChangeLog } from '@/components/shared/change-log/change-log';
import { Tabs, TabsContent } from '@/components/ui/tabs';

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
}: InchargeShowProps) {
    return (
        <>
            <Head title={incharge.full_name} />

            <div className="space-y-6">
                <InchargeProfileHeader incharge={incharge} />
                <InchargeIdentityCard incharge={incharge} ranks={ranks} />

                <Tabs value={activeTab === 'profile' ? 'overview' : activeTab}>
                    <InchargeTabList inchargeId={incharge.id} />

                    <TabsContent value="overview" className="mt-4">
                        <InchargeOverviewTab
                            incharge={incharge}
                            ranks={ranks}
                            currentTeamsCount={
                                summary?.current_teams_count ?? 0
                            }
                        />
                    </TabsContent>
                    <TabsContent value="achievements" className="mt-4">
                        <InchargeAchievementsTab
                            incharge={incharge}
                            data={achievements}
                            options={{ sports, levels: achievement_levels }}
                        />
                    </TabsContent>
                    <TabsContent value="special-achievements" className="mt-4">
                        <InchargeSpecialAchievementsTab
                            incharge={incharge}
                            data={specialAchievements}
                        />
                    </TabsContent>
                    <TabsContent value="teams" className="mt-4">
                        <InchargeTeamsTab assignments={assignments} />
                    </TabsContent>
                    <TabsContent value="changelog" className="mt-4">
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

InchargesShow.layout = {
    breadcrumbs: [
        { title: 'Team Prabhari', href: InchargeController.index.url() },
    ],
};
