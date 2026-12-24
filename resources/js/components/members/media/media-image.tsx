import type { ComponentProps } from 'react';
import type { MediaFile } from './types';

/**
 * A photo without the browser's own save menu and dragging, so that taking it
 * out of the application goes through the recorded download.
 */
export function MediaImage({
    file,
    fullSize = false,
    ...props
}: { file: MediaFile; fullSize?: boolean } & ComponentProps<'img'>) {
    return (
        <img
            {...props}
            // Set before src: some browsers start loading as soon as they see src.
            loading="lazy"
            src={fullSize ? file.url : file.thumbnail_url}
            alt={file.caption ?? file.original_name}
            draggable={false}
            onContextMenu={(event) => event.preventDefault()}
        />
    );
}
