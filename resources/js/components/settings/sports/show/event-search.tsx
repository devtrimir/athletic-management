import { Search } from 'lucide-react';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/use-translation';
import { EventMatch } from './event-match';
import type { EventDirectoryItem } from './types';

const MAX_MATCHES = 20;

/** Events whose name or code contains the text, without those of the sport on the page. */
function findInOtherSports(
    events: EventDirectoryItem[],
    sportId: number,
    query: string,
): EventDirectoryItem[] {
    if (!query) {
        return [];
    }

    return events
        .filter(
            (event) =>
                event.sport_id !== sportId &&
                (event.name.toLowerCase().includes(query) ||
                    event.code?.toLowerCase().includes(query)),
        )
        .slice(0, MAX_MATCHES);
}

export function EventSearch({
    sportId,
    events,
}: {
    sportId: number;
    events: EventDirectoryItem[];
}) {
    const { t } = useTranslation();
    const [search, setSearch] = useState('');
    const query = search.trim().toLowerCase();
    const matches = findInOtherSports(events, sportId, query);

    return (
        <div className="rounded-lg border bg-card/50 p-4">
            <label
                className="mb-2 block text-sm font-medium"
                htmlFor="event-search"
            >
                <span className="inline-flex items-center gap-2">
                    <Search className="h-4 w-4" />
                    {t('Find event')}
                </span>
            </label>
            <Input
                id="event-search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t('Search event by name or code…')}
                className="mb-3"
            />
            {matches.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    {query
                        ? t('No matching event.')
                        : t('Search event by name or code…')}
                </p>
            ) : (
                <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">
                        {t('Matches in other sports')}
                    </p>
                    <div className="space-y-2">
                        {matches.map((event) => (
                            <EventMatch key={event.id} event={event} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
