import { ActiveBadge } from '@/components/settings/settings-listing';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { translateValue } from '@/lib/external-coaching';
import { eventAnchor } from './labels';
import type { SportEvent } from './types';
import { VariantsTable } from './variants-table';

function EventCard({ event }: { event: SportEvent }) {
    const { t } = useTranslation();

    return (
        <div
            id={eventAnchor(event.id)}
            className="scroll-mt-4 overflow-hidden rounded-lg border"
        >
            <div className="flex flex-col gap-2 bg-muted/40 px-4 py-3 md:flex-row md:items-center md:justify-between">
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-medium">{event.name}</h3>
                        <Badge variant="outline" className="font-mono">
                            {event.code}
                        </Badge>
                        {event.discipline_type && (
                            <Badge variant="secondary">
                                {translateValue(event.discipline_type, t)}
                            </Badge>
                        )}
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {t('Variants')}: {event.variants_count}
                    </p>
                </div>
                <ActiveBadge active={event.is_active} />
            </div>
            {event.variants.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                    {t('No variants recorded.')}
                </div>
            ) : (
                <VariantsTable variants={event.variants} />
            )}
        </div>
    );
}

export function EventList({ events }: { events: SportEvent[] }) {
    const { t } = useTranslation();

    return (
        <>
            <div className="flex items-center justify-between gap-3">
                <h2 className="text-base font-semibold">
                    {t('Events and variants')}
                </h2>
                <Badge variant="outline">{t('Read only')}</Badge>
            </div>
            {events.length === 0 ? (
                <div className="rounded-lg border py-12 text-center text-muted-foreground">
                    {t('No sport events recorded.')}
                </div>
            ) : (
                <div className="space-y-4">
                    {events.map((event) => (
                        <EventCard key={event.id} event={event} />
                    ))}
                </div>
            )}
        </>
    );
}
