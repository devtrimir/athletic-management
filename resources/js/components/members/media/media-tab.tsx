import { Upload } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { DeletePhotoDialog } from './delete-photo-dialog';
import { allMediaFiles } from './helpers';
import { MediaFilterBar } from './media-filter-bar';
import { Lightbox } from './media-lightbox';
import { TaggedMediaSection, TournamentMediaSection } from './media-sections';
import { MediaSelectionBar } from './media-selection-bar';
import { NoMedia } from './no-media';
import type {
    MediaActions,
    MediaFile,
    MediaViewMode,
    MemberMedia,
} from './types';
import { UploadPhotosDialog } from './upload-photos-dialog';
import { useMemberMedia } from './use-member-media';
import { ViewModeToggle } from './view-mode-toggle';

export function MemberMediaTab({
    memberId,
    canUpload,
    canDelete,
    initialMedia,
}: {
    memberId: number;
    canUpload: boolean;
    canDelete: boolean;
    initialMedia: MemberMedia;
}) {
    const { t } = useTranslation();
    const library = useMemberMedia(memberId, initialMedia);
    const { media, filters, activeFilterCount } = library;
    const [viewMode, setViewMode] = useState<MediaViewMode>('grid');
    const [uploadOpen, setUploadOpen] = useState(false);
    const [openFile, setOpenFile] = useState<MediaFile | null>(null);
    const [fileToDelete, setFileToDelete] = useState<MediaFile | null>(null);
    const [pickedIds, setPickedIds] = useState<number[]>([]);
    const files = allMediaFiles(media);
    const fileIds = files.map((file) => file.id);
    // Photos that were filtered out or deleted no longer count as selected.
    const selectedIds = pickedIds.filter((id) => fileIds.includes(id));

    const actions: MediaActions = {
        viewMode,
        canDelete,
        selectedIds,
        onToggle: (fileId) =>
            setPickedIds(
                selectedIds.includes(fileId)
                    ? selectedIds.filter((id) => id !== fileId)
                    : [...selectedIds, fileId],
            ),
        onOpen: setOpenFile,
        onDelete: setFileToDelete,
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
                <ViewModeToggle mode={viewMode} onChange={setViewMode} />
                <MediaFilterBar
                    filters={filters}
                    options={media.options}
                    onChange={library.changeFilter}
                    onReset={library.resetFilters}
                    activeCount={activeFilterCount}
                />
                <span className="ml-auto text-xs text-muted-foreground">
                    {media.total} {t('photos')}
                </span>
                {canUpload && (
                    <Button size="sm" onClick={() => setUploadOpen(true)}>
                        <Upload className="mr-1.5 size-4" />
                        {t('Upload photos')}
                    </Button>
                )}
            </div>

            {files.length === 0 ? (
                <NoMedia
                    filtered={activeFilterCount > 0}
                    onClearFilters={library.resetFilters}
                />
            ) : (
                <div
                    className={`space-y-3 transition-opacity ${library.loading ? 'opacity-60' : ''}`}
                >
                    <MediaSelectionBar
                        memberId={memberId}
                        fileIds={fileIds}
                        selectedIds={selectedIds}
                        onSelect={setPickedIds}
                    />
                    {media.tagged.map((group) => (
                        <TaggedMediaSection
                            key={group.tag}
                            group={group}
                            actions={actions}
                        />
                    ))}
                    {media.data.map((tournamentMedia, index) => (
                        <TournamentMediaSection
                            key={
                                tournamentMedia.tournament?.id ??
                                `unknown-${index}`
                            }
                            tournamentMedia={tournamentMedia}
                            actions={actions}
                        />
                    ))}
                </div>
            )}

            {openFile && (
                <Lightbox
                    files={files}
                    index={fileIds.indexOf(openFile.id)}
                    onClose={() => setOpenFile(null)}
                />
            )}
            {uploadOpen && (
                <UploadPhotosDialog
                    memberId={memberId}
                    knownTags={media.options.tags}
                    onClose={() => setUploadOpen(false)}
                    onUploaded={library.reload}
                />
            )}
            {fileToDelete && (
                <DeletePhotoDialog
                    file={fileToDelete}
                    onDelete={library.deleteFile}
                    onClose={() => setFileToDelete(null)}
                />
            )}
        </div>
    );
}
