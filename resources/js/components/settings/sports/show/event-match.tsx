import { router } from '@inertiajs/react';
import SportController from '@/actions/App/Http/Controllers/Settings/SportController';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import type { EventDirectoryItem } from './types';

/** An event found in another sport, with a button that opens that sport. */
export function EventMatch({ event }: { event: EventDirectoryItem }) {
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
            <Button
                variant="outline"
                size="sm"
                onClick={() =>
                    router.visit(SportController.show.url(event.sport_id))
                }
            >
                {t('Go to sport')}
            </Button>
        </div>
    );
}
