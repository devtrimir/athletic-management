import { MediaGridItem } from './media-grid-item';
import { MediaListItem } from './media-list-item';
import type { MediaActions, MediaFile } from './types';

/** The photos of one section, as a grid or a list. */
export function MediaItems({
    files,
    actions,
}: {
    files: MediaFile[];
    actions: MediaActions;
}) {
    const large = actions.viewMode === 'large';
    const itemProps = (file: MediaFile) => ({
        file,
        selected: actions.selectedIds.includes(file.id),
        onToggle: () => actions.onToggle(file.id),
        onOpen: () => actions.onOpen(file),
        onDelete: () => actions.onDelete(file),
        canDelete: actions.canDelete,
    });

    if (actions.viewMode === 'list') {
        return (
            <div className="space-y-1.5">
                {files.map((file) => (
                    <MediaListItem key={file.id} {...itemProps(file)} />
                ))}
            </div>
        );
    }

    return (
        <div
            className={`grid gap-2 ${large ? 'grid-cols-[repeat(auto-fill,minmax(16rem,1fr))]' : 'grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))]'}`}
        >
            {files.map((file) => (
                <MediaGridItem
                    key={file.id}
                    {...itemProps(file)}
                    large={large}
                />
            ))}
        </div>
    );
}
