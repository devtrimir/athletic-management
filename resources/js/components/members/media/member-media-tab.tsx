import { useState } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { allMediaFiles, sportOptions, tournamentOptions } from './helpers';
import { MediaFilterBar } from './media-filter-bar';
import { Lightbox } from './media-lightbox';
import { MediaTabSkeleton, NoMedia } from './media-tab-states';
import { TournamentMediaSection } from './tournament-media-section';
import type { MediaFile, MediaViewMode, MemberMedia } from './types';
import { useMemberMedia } from './use-member-media';
import { ViewModeToggle } from './view-mode-toggle';

export function MemberMediaTab({
    memberId,
    canDelete,
    initialData = null,
}: {
    memberId: number;
    canDelete: boolean;
    initialData?: MemberMedia | null;
}) {
    const { t } = useTranslation();
    const {
        media,
        loading,
        filters,
        activeFilterCount,
        changeFilter,
        resetFilters,
        deletingId,
        deleteFile,
    } = useMemberMedia(memberId, initialData);
    const [viewMode, setViewMode] = useState<MediaViewMode>('grid');
    const [lightbox, setLightbox] = useState<{
        files: MediaFile[];
        index: number;
    } | null>(null);

    function openLightbox(file: MediaFile): void {
        const files = allMediaFiles(media);

        setLightbox({ files, index: files.indexOf(file) });
    }

    if (loading) {
        return <MediaTabSkeleton />;
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
                <ViewModeToggle mode={viewMode} onChange={setViewMode} />
                <MediaFilterBar
                    filters={filters}
                    onChange={changeFilter}
                    onReset={resetFilters}
                    tournaments={tournamentOptions(media)}
                    sports={sportOptions(media)}
                    activeCount={activeFilterCount}
                />
                <span className="ml-auto text-xs text-muted-foreground">
                    {media?.total ?? 0} {t('photos')}
                </span>
            </div>

            {!media || media.total === 0 ? (
                <NoMedia
                    filtered={activeFilterCount > 0}
                    onClearFilters={resetFilters}
                />
            ) : (
                <div className="space-y-2">
                    {media.data.map((tournamentMedia, index) => (
                        <TournamentMediaSection
                            key={tournamentMedia.tournament?.id ?? index}
                            tournamentMedia={tournamentMedia}
                            viewMode={viewMode}
                            canDelete={canDelete}
                            deletingId={deletingId}
                            onOpen={openLightbox}
                            onDelete={(fileId) => void deleteFile(fileId)}
                        />
                    ))}
                </div>
            )}

            {lightbox && (
                <Lightbox
                    files={lightbox.files}
                    index={lightbox.index}
                    onClose={() => setLightbox(null)}
                />
            )}
        </div>
    );
}
