import { Head, setLayoutProps } from '@inertiajs/react';
import SportController from '@/actions/App/Http/Controllers/Settings/SportController';
import { EventList } from '@/components/settings/sports/show/event-list';
import { EventSearch } from '@/components/settings/sports/show/event-search';
import { SportCounts } from '@/components/settings/sports/show/sport-counts';
import { SportHeader } from '@/components/settings/sports/show/sport-header';
import type { SportShowProps } from '@/components/settings/sports/show/types';
import { WeightCategories } from '@/components/settings/sports/show/weight-categories';
import { useTranslation } from '@/hooks/use-translation';

export default function Show({
    sport,
    sports,
    event_directory: eventDirectory,
}: SportShowProps) {
    const { t } = useTranslation();

    setLayoutProps({
        breadcrumbs: [
            { title: t('Sports'), href: SportController.index.url() },
            { title: sport.name, href: SportController.show.url(sport.id) },
        ],
    });

    return (
        <>
            <Head title={sport.name} />

            <h1 className="sr-only">{sport.name}</h1>

            <div className="space-y-6">
                <SportHeader sport={sport} sports={sports} />
                <SportCounts sport={sport} />
                <section className="space-y-3">
                    <EventSearch sportId={sport.id} events={eventDirectory} />
                    <EventList events={sport.events} />
                </section>
                {sport.weight_categories.length > 0 && (
                    <WeightCategories categories={sport.weight_categories} />
                )}
            </div>
        </>
    );
}
