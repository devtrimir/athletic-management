import { useState } from 'react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';
import type { MediaFile } from './types';

/** How far below the screen a photo starts loading: about one row ahead. */
const PRELOAD_MARGIN = '200px';

/**
 * A photo that is requested only when it is about to appear on screen. The
 * browser's own lazy loading starts much earlier and would fetch many photos
 * nobody scrolls to.
 *
 * The browser's save menu and dragging are off, so that taking a photo out of
 * the application goes through the recorded download.
 */
export function MediaImage({
    file,
    fullSize = false,
    className,
    ...props
}: { file: MediaFile; fullSize?: boolean } & ComponentProps<'img'>) {
    const [nearScreen, setNearScreen] = useState(fullSize);

    function watchPosition(image: HTMLImageElement | null) {
        if (!image || nearScreen) {
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    setNearScreen(true);
                }
            },
            { rootMargin: PRELOAD_MARGIN },
        );

        observer.observe(image);

        return () => observer.disconnect();
    }

    const url = fullSize ? file.url : file.thumbnail_url;

    return (
        <img
            {...props}
            ref={watchPosition}
            src={nearScreen ? url : undefined}
            alt={file.caption ?? file.original_name}
            className={cn('text-transparent', className)}
            draggable={false}
            onContextMenu={(event) => event.preventDefault()}
        />
    );
}
