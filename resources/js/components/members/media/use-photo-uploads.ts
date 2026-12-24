import { useState } from 'react';
import { store } from '@/actions/App/Http/Controllers/MediaFileController';
import { useTranslation } from '@/hooks/use-translation';
import { getCsrfToken } from '@/lib/utils';
import type { MediaFile, UploadItem } from './types';

export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

/** crypto.randomUUID is missing on pages not served over HTTPS. */
function newLocalId(): string {
    return typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/** Empty when the server sent no message or something other than JSON. */
function serverMessage(responseText: string): string {
    try {
        return (JSON.parse(responseText) as { message?: string }).message ?? '';
    } catch {
        return '';
    }
}

/** Uploads each photo as soon as it is added and tracks its progress. */
export function usePhotoUploads(
    participationId: number,
    onUploaded: (file: MediaFile) => void,
) {
    const { t } = useTranslation();
    const [items, setItems] = useState<UploadItem[]>([]);

    function updateItem(localId: string, changes: Partial<UploadItem>): void {
        setItems((previous) =>
            previous.map((item) =>
                item.localId === localId ? { ...item, ...changes } : item,
            ),
        );
    }

    function upload(localId: string, file: File): void {
        // fetch cannot report upload progress, so this uses XMLHttpRequest.
        const request = new XMLHttpRequest();

        request.upload.onprogress = (event) => {
            if (event.lengthComputable) {
                const percent = Math.round((event.loaded / event.total) * 100);

                // 100 is kept for when the server has saved the photo.
                updateItem(localId, { progress: Math.min(99, percent) });
            }
        };

        request.onload = () => {
            if (request.status !== 200 && request.status !== 201) {
                updateItem(localId, {
                    status: 'error',
                    error:
                        serverMessage(request.responseText) ||
                        t('Upload failed.'),
                });

                return;
            }

            const json = JSON.parse(request.responseText) as
                | { data: MediaFile }
                | MediaFile;

            updateItem(localId, { status: 'done', progress: 100 });
            onUploaded('data' in json ? json.data : json);
        };

        request.onerror = () =>
            updateItem(localId, {
                status: 'error',
                error: t('Upload failed.'),
            });

        const body = new FormData();
        body.append('file', file);
        request.open('POST', store.url(participationId));
        request.setRequestHeader('X-CSRF-TOKEN', getCsrfToken());
        request.send(body);
    }

    /** Files of another type or over the size limit are skipped. */
    function addFiles(files: File[]): void {
        for (const file of files) {
            if (
                !PHOTO_TYPES.includes(file.type) ||
                file.size > MAX_PHOTO_BYTES
            ) {
                continue;
            }

            const localId = newLocalId();

            setItems((previous) => [
                ...previous,
                { localId, file, progress: 0, status: 'uploading' },
            ]);
            upload(localId, file);
        }
    }

    return {
        items,
        addFiles,
        removeItem: (localId: string): void =>
            setItems((previous) =>
                previous.filter((item) => item.localId !== localId),
            ),
    };
}
