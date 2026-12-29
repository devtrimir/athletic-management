import { useState } from 'react';
import {
    FILE_RULES,
    fileProblem,
} from '@/components/shared/file-upload/file-rules';
import { useTranslation } from '@/hooks/use-translation';
import { getCsrfToken } from '@/lib/utils';
import type { MediaFile, UploadItem } from './types';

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

/** A list of photos to upload, one request each, with their progress. */
export function usePhotoUploads(url: string) {
    const { t } = useTranslation();
    const [items, setItems] = useState<UploadItem[]>([]);

    function updateItem(localId: string, changes: Partial<UploadItem>): void {
        setItems((previous) =>
            previous.map((item) =>
                item.localId === localId ? { ...item, ...changes } : item,
            ),
        );
    }

    function newItem(file: File): UploadItem {
        const item = { localId: newLocalId(), file, progress: 0 };

        const problem = fileProblem(file, FILE_RULES.photo, t);

        if (problem) {
            return { ...item, status: 'rejected', error: problem };
        }

        return { ...item, status: 'waiting' };
    }

    /** Returns the added items, for callers that upload them straight away. */
    function addFiles(files: File[]): UploadItem[] {
        const added = files.map(newItem);

        setItems((previous) => [...previous, ...added]);

        return added;
    }

    /** Resolves to the saved photo, or to null when the upload failed. */
    function uploadItem(
        { localId, file }: UploadItem,
        fields: Record<string, string>,
    ): Promise<MediaFile | null> {
        return new Promise((resolve) => {
            // fetch cannot report upload progress, so this uses XMLHttpRequest.
            const request = new XMLHttpRequest();

            function fail(message: string): void {
                updateItem(localId, {
                    status: 'error',
                    error: message || t('Upload failed.'),
                });
                resolve(null);
            }

            request.upload.onprogress = (event) => {
                if (event.lengthComputable) {
                    updateItem(localId, {
                        progress: (event.loaded / event.total) * 100,
                    });
                }
            };
            request.onload = () => {
                if (request.status !== 201) {
                    fail(serverMessage(request.responseText));

                    return;
                }

                updateItem(localId, { status: 'done', progress: 100 });
                resolve(JSON.parse(request.responseText) as MediaFile);
            };
            request.onerror = () => fail('');

            const body = new FormData();
            body.append('file', file);
            Object.entries(fields).forEach(([name, value]) =>
                body.append(name, value),
            );

            updateItem(localId, {
                status: 'uploading',
                progress: 0,
                error: undefined,
            });
            request.open('POST', url);
            request.setRequestHeader('Accept', 'application/json');
            request.setRequestHeader('X-CSRF-TOKEN', getCsrfToken());
            request.send(body);
        });
    }

    return {
        items,
        addFiles,
        removeItem: (localId: string): void =>
            setItems((previous) =>
                previous.filter((item) => item.localId !== localId),
            ),
        /** Sends the photos that are still waiting. Returns the saved ones. */
        uploadItems: async (
            itemsToUpload: UploadItem[],
            fields: Record<string, string> = {},
        ): Promise<MediaFile[]> => {
            const results = await Promise.all(
                itemsToUpload
                    .filter((item) => item.status !== 'rejected')
                    .map((item) => uploadItem(item, fields)),
            );

            return results.filter((file) => file !== null);
        },
    };
}
