import { Link } from '@inertiajs/react';
import SportController from '@/actions/App/Http/Controllers/Settings/SportController';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { eventAnchor } from './labels';
import type { EventDirectoryItem } from './types';

/** An event found by the search, with a button that jumps to it or opens its sport. */
export function EventMatch({
    event,
    onThisPage,
}: {
    event: EventDirectoryItem;
    onThisPage: boolean;
}) {
    const { t } = useTranslation();
    const hasTeamVariants = event.team_variant_count > 0;
    const hasIndividualVariants = event.individual_variant_count > 0;

    return (
        <div className="flex flex-col gap-2 border p-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
                <p className="text-sm font-medium">{event.name}</p>
                <p className="text-xs text-muted-foreground">
                    {event.code}
                    {event.sport_name && ` • ${event.sport_name}`}
                    {event.sport_code && ` (${event.sport_code})`}
                </p>
                <div className="inline-flex gap-1">
                    {hasTeamVariants && (
                        <Badge variant="outline">{t('Team')}</Badge>
                    )}
                    {hasIndividualVariants && (
                        <Badge variant="outline">{t('Individual')}</Badge>
                    )}
                    {!hasTeamVariants && !hasIndividualVariants && (
                        <Badge variant="outline">
                            {t('No variants recorded.')}
                        </Badge>
                    )}
                </div>
            </div>
            <Button variant="outline" size="sm" asChild>
                {onThisPage ? (
                    <a href={`#${eventAnchor(event.id)}`}>{t('Go to event')}</a>
                ) : (
                    <Link href={SportController.show.url(event.sport_id)}>
                        {t('Go to sport')}
                    </Link>
                )}
            </Button>
        </div>
    );
}
