import { useEffect, useState } from 'react';
import {
    destroy,
    index,
} from '@/actions/App/Http/Controllers/MediaFileController';
import { getCsrfToken } from '@/lib/utils';
import type { MediaFile } from './types';

/** Loads the photos each time the sheet opens. `media` is null until then. */
export function useParticipationMedia(participationId: number, open: boolean) {
    const [media, setMedia] = useState<MediaFile[] | null>(null);
    const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
    const [deletingId, setDeletingId] = useState<number | null>(null);

    useEffect(() => {
        if (!open) {
            return;
        }

        let cancelled = false;

        fetch(index.url(participationId), {
            headers: { Accept: 'application/json' },
            credentials: 'same-origin',
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error('Photos could not be loaded.');
                }

                return response.json();
            })
            .then((files: MediaFile[]) => {
                if (!cancelled) {
                    setMedia(files);
                    setLightboxIndex(null);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setMedia([]);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [open, participationId]);

    async function deleteFile(fileId: number): Promise<void> {
        setDeletingId(fileId);

        try {
            const response = await fetch(destroy.url(fileId), {
                method: 'DELETE',
                headers: { 'X-CSRF-TOKEN': getCsrfToken() },
                credentials: 'same-origin',
            });

            if (response.ok) {
                setMedia((previous) =>
                    (previous ?? []).filter((file) => file.id !== fileId),
                );
            }
        } finally {
            setDeletingId(null);
        }
    }

    return {
        media,
        addFiles: (files: MediaFile[]): void =>
            setMedia((previous) => [...files, ...(previous ?? [])]),
        deletingId,
        deleteFile,
        lightboxIndex,
        setLightboxIndex,
    };
}
