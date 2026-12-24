import { ChevronDown } from 'lucide-react';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { useTranslation } from '@/hooks/use-translation';
import { EventMediaGroup } from './event-media-group';
import type { MediaGroupActions } from './event-media-group';
import type { TournamentMedia } from './types';

export function TournamentMediaSection({
    tournamentMedia,
    ...actions
}: MediaGroupActions & { tournamentMedia: TournamentMedia }) {
    const { t } = useTranslation();
    const { tournament, events, total } = tournamentMedia;

    return (
        <Collapsible defaultOpen>
            <CollapsibleTrigger className="group flex w-full items-center gap-2 rounded-lg bg-muted/50 px-4 py-3 text-left transition-colors hover:bg-muted/80">
                <ChevronDown className="size-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
                <div className="min-w-0 flex-1">
                    <span className="truncate text-sm font-semibold">
                        {tournament?.name ?? t('Unknown tournament')}
                    </span>
                    {/* FIXME: the server sends label_hi, not name, so this is blank. */}
                    {tournament?.tier && (
                        <span className="ml-2 text-xs text-muted-foreground">
                            {tournament.tier.name}
                        </span>
                    )}
                    {tournament?.date_from && (
                        <span className="ml-2 text-xs text-muted-foreground">
                            {new Date(tournament.date_from).getFullYear()}
                        </span>
                    )}
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">
                    {total} {t('photos')}
                </span>
            </CollapsibleTrigger>

            <CollapsibleContent>
                <div className="mt-3 space-y-6 px-1">
                    {events.map((eventMedia, index) => (
                        <EventMediaGroup
                            key={eventMedia.event?.id ?? index}
                            eventMedia={eventMedia}
                            {...actions}
                        />
                    ))}
                </div>
            </CollapsibleContent>
        </Collapsible>
    );
}
