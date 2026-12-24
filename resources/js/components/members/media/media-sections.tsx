import { ChevronDown, Tag, Trophy } from 'lucide-react';
import type { ReactNode } from 'react';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { useTranslation } from '@/hooks/use-translation';
import { MediaItems } from './media-items';
import type {
    EventMedia,
    MediaActions,
    TaggedMedia,
    TournamentMedia,
} from './types';

function MediaSection({
    icon,
    title,
    details,
    total,
    children,
}: {
    icon: ReactNode;
    title: string;
    details?: string;
    total: number;
    children: ReactNode;
}) {
    const { t } = useTranslation();

    return (
        <Collapsible defaultOpen>
            <CollapsibleTrigger className="group flex w-full items-center gap-2 rounded-lg bg-muted/50 px-4 py-2 text-left transition-colors hover:bg-muted/80">
                <ChevronDown className="size-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
                {icon}
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                    {title}
                    {details && (
                        <span className="ml-2 text-xs font-normal text-muted-foreground">
                            {details}
                        </span>
                    )}
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">
                    {total} {t('photos')}
                </span>
            </CollapsibleTrigger>
            <CollapsibleContent>
                <div className="mt-2 mb-3 space-y-4 px-1">{children}</div>
            </CollapsibleContent>
        </Collapsible>
    );
}

export function TaggedMediaSection({
    group,
    actions,
}: {
    group: TaggedMedia;
    actions: MediaActions;
}) {
    return (
        <MediaSection
            icon={<Tag className="size-4 text-muted-foreground" />}
            title={group.tag}
            total={group.count}
        >
            <MediaItems files={group.media} actions={actions} />
        </MediaSection>
    );
}

function EventHeading({ eventMedia }: { eventMedia: EventMedia }) {
    const { t } = useTranslation();
    const { event, count } = eventMedia;

    return (
        <h4 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {event?.name ?? t('Unknown event')}
            {event?.sport && (
                <span className="font-normal tracking-normal text-muted-foreground/70 normal-case">
                    — {event.sport.name}
                </span>
            )}
            <span className="ml-auto font-normal tracking-normal normal-case">
                {count}
            </span>
        </h4>
    );
}

export function TournamentMediaSection({
    tournamentMedia,
    actions,
}: {
    tournamentMedia: TournamentMedia;
    actions: MediaActions;
}) {
    const { t } = useTranslation();
    const { tournament, events, total } = tournamentMedia;
    const details = [tournament?.tier?.name, tournament?.date_from?.slice(0, 4)]
        .filter(Boolean)
        .join(' · ');

    return (
        <MediaSection
            icon={<Trophy className="size-4 text-muted-foreground" />}
            title={tournament?.name ?? t('Unknown tournament')}
            details={details}
            total={total}
        >
            {events.map((eventMedia, index) => (
                <div
                    key={eventMedia.event?.id ?? `unknown-${index}`}
                    className="space-y-2"
                >
                    <EventHeading eventMedia={eventMedia} />
                    <MediaItems files={eventMedia.media} actions={actions} />
                </div>
            ))}
        </MediaSection>
    );
}
