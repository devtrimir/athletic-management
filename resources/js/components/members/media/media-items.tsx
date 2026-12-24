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
            className={`grid gap-3 ${large ? 'grid-cols-2' : 'grid-cols-3 sm:grid-cols-4 lg:grid-cols-6'}`}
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
