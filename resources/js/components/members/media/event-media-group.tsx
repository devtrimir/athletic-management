import { useTranslation } from '@/hooks/use-translation';
import { MediaGridItem } from './media-grid-item';
import { MediaListItem } from './media-list-item';
import type { EventMedia, MediaFile, MediaViewMode } from './types';

/** What a photo can do, passed down from the tab to each event. */
export type MediaGroupActions = {
    viewMode: MediaViewMode;
    canDelete: boolean;
    deletingId: number | null;
    onOpen: (file: MediaFile) => void;
    onDelete: (fileId: number) => void;
};

export function EventMediaGroup({
    eventMedia,
    viewMode,
    canDelete,
    deletingId,
    onOpen,
    onDelete,
}: MediaGroupActions & { eventMedia: EventMedia }) {
    const { t } = useTranslation();
    const large = viewMode === 'large';
    const itemProps = (file: MediaFile) => ({
        file,
        onOpen: () => onOpen(file),
        onDelete: () => onDelete(file.id),
        canDelete,
        deleting: deletingId === file.id,
    });

    return (
        <div className="space-y-3">
            <h4 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {eventMedia.event?.name ?? t('Unknown event')}
                {eventMedia.event?.sport && (
                    <span className="font-normal tracking-normal text-muted-foreground/70 normal-case">
                        — {eventMedia.event.sport.name}
                    </span>
                )}
                <span className="ml-auto font-normal tracking-normal normal-case">
                    {eventMedia.count}
                </span>
            </h4>

            {viewMode === 'list' ? (
                <div className="space-y-1.5">
                    {eventMedia.media.map((file) => (
                        <MediaListItem key={file.id} {...itemProps(file)} />
                    ))}
                </div>
            ) : (
                <div
                    className={`grid gap-3 ${large ? 'grid-cols-2' : 'grid-cols-3 sm:grid-cols-4'}`}
                >
                    {eventMedia.media.map((file) => (
                        <MediaGridItem
                            key={file.id}
                            {...itemProps(file)}
                            large={large}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
