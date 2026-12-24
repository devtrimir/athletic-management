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
            .then((response) => response.json())
            .then((json: { data: MediaFile[] }) => {
                if (!cancelled) {
                    // FIXME: the server sends a plain array, so saved photos never show.
                    setMedia(json.data ?? []);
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
            const response = await fetch(
                destroy.url({
                    participation: participationId,
                    mediaFile: fileId,
                }),
                {
                    method: 'DELETE',
                    headers: { 'X-CSRF-TOKEN': getCsrfToken() },
                    credentials: 'same-origin',
                },
            );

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
        addFile: (file: MediaFile): void =>
            setMedia((previous) => [file, ...(previous ?? [])]),
        deletingId,
        deleteFile,
        lightboxIndex,
        setLightboxIndex,
    };
}
