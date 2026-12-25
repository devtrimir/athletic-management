import { Head, setLayoutProps } from '@inertiajs/react';
import { index as tournamentsIndex } from '@/actions/App/Http/Controllers/TournamentController';
import { EventTotals } from '@/components/tournaments/show/events/event-totals';
import { TournamentEventsTab } from '@/components/tournaments/show/events/events-tab';
import { TournamentOverviewTab } from '@/components/tournaments/show/overview-tab';
import type { TournamentShowProps } from '@/components/tournaments/show/page-props';
import { TournamentPointsListener } from '@/components/tournaments/show/tournament-points-listener';
import { TournamentProfileHeader } from '@/components/tournaments/show/tournament-profile-header';
import { TournamentTabList } from '@/components/tournaments/show/tournament-tab-list';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';

export default function TournamentsShow({
    tournament,
    eventSummary,
    activeTab,
    events = [],
    eventFilters = {},
    sports,
    eventVariants,
    ranks,
}: TournamentShowProps) {
    const { t } = useTranslation();

    setLayoutProps({
        breadcrumbs: [
            { title: t('Tournaments'), href: tournamentsIndex.url() },
            { title: tournament.name },
        ],
    });

    return (
        <>
            <Head title={tournament.name} />
            <TournamentPointsListener tournamentId={tournament.id} />

            <div className="space-y-6">
                <TournamentProfileHeader tournament={tournament} />

                <Tabs value={activeTab}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <TournamentTabList
                            tournamentId={tournament.id}
                            eventFilters={eventFilters}
                        />
                        {activeTab === 'events' && (
                            <EventTotals summary={eventSummary} />
                        )}
                    </div>

                    <TabsContent value="overview">
                        <TournamentOverviewTab
                            tournament={tournament}
                            summary={eventSummary}
                        />
                    </TabsContent>
                    <TabsContent value="events">
                        <TournamentEventsTab
                            tournament={tournament}
                            events={events}
                            filters={eventFilters}
                            options={{ sports, eventVariants }}
                            ranks={ranks}
                        />
                    </TabsContent>
                </Tabs>
            </div>
        </>
    );
}
