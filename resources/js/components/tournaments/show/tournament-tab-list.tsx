import { Link } from '@inertiajs/react';
import { show as showTournament } from '@/actions/App/Http/Controllers/TournamentController';
import { events as tournamentEvents } from '@/actions/App/Http/Controllers/TournamentProfileTabController';
import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import type { EventFilters } from './types';
import { useEventFilters, useTournamentListParams } from './use-event-filters';

export function TournamentTabList({
    tournamentId,
    eventFilters,
}: {
    tournamentId: number;
    eventFilters: EventFilters;
}) {
    const { t } = useTranslation();
    const listParams = useTournamentListParams();
    const { withFilters } = useEventFilters(tournamentId, eventFilters);

    return (
        <TabsList>
            <TabsTrigger value="overview" asChild>
                <Link
                    href={showTournament.url(tournamentId, {
                        query: listParams,
                    })}
                    prefetch
                >
                    {t('Overview')}
                </Link>
            </TabsTrigger>
            <TabsTrigger value="events" asChild>
                <Link
                    href={withFilters(tournamentEvents.url(tournamentId))}
                    prefetch
                >
                    {t('Events')}
                </Link>
            </TabsTrigger>
        </TabsList>
    );
}
