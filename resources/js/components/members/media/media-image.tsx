import type { ComponentProps } from 'react';
import type { MediaFile } from './types';

/**
 * A photo without the browser's own save menu and dragging, so that taking it
 * out of the application goes through the recorded download.
 */
export function MediaImage({
    file,
    ...props
}: { file: MediaFile } & ComponentProps<'img'>) {
    return (
        <img
            {...props}
            src={file.url}
            alt={file.caption ?? file.original_name}
            loading="lazy"
            draggable={false}
            onContextMenu={(event) => event.preventDefault()}
        />
    );
}
