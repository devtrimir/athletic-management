import { useHttp } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { getCsrfToken } from '@/lib/utils';
import { memberMediaUrl, removeMediaFile } from './helpers';
import type { MediaFilters, MemberMedia } from './types';

const NO_FILTERS: MediaFilters = {
    tournament_id: '',
    sport_id: '',
    session_id: '',
    medal_type: '',
};

const NO_MEDIA: MemberMedia = { data: [], total: 0 };

/** Uses the photos sent with the page, or loads them when there are none. */
export function useMemberMedia(
    memberId: number,
    initialData: MemberMedia | null,
) {
    const [loadedMedia, setLoadedMedia] = useState<MemberMedia | null>(null);
    const [filters, setFilters] = useState(NO_FILTERS);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const fetchedRef = useRef(false);
    const { get, processing } = useHttp<Record<string, never>, MemberMedia>({});
    const media = loadedMedia ?? initialData;

    function fetchMedia(nextFilters: MediaFilters): void {
        get(memberMediaUrl(memberId, nextFilters), {
            onSuccess: (response) =>
                setLoadedMedia(
                    (response as unknown as MemberMedia) ?? NO_MEDIA,
                ),
            onError: () => setLoadedMedia(NO_MEDIA),
        });
    }

    useEffect(() => {
        if (initialData || fetchedRef.current) {
            return;
        }

        fetchedRef.current = true;
        fetchMedia(filters);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialData, memberId]);

    // FIXME: photos sent with the page are never filtered.
    function applyFilters(nextFilters: MediaFilters): void {
        setFilters(nextFilters);

        if (initialData) {
            return;
        }

        fetchedRef.current = false;
        fetchMedia(nextFilters);
    }

    async function deleteFile(fileId: number): Promise<void> {
        setDeletingId(fileId);

        try {
            // FIXME: needs the photo's participation id; 0 always returns 404.
            const response = await fetch(`/participations/0/media/${fileId}`, {
                method: 'DELETE',
                headers: { 'X-CSRF-TOKEN': getCsrfToken() },
            });

            if (response.ok) {
                setLoadedMedia((previous) => {
                    const current = previous ?? initialData;

                    return current ? removeMediaFile(current, fileId) : null;
                });
            }
        } finally {
            setDeletingId(null);
        }
    }

    return {
        media,
        loading: processing && !media,
        filters,
        activeFilterCount: Object.values(filters).filter(Boolean).length,
        changeFilter: (name: keyof MediaFilters, value: string): void =>
            applyFilters({ ...filters, [name]: value }),
        resetFilters: (): void => applyFilters(NO_FILTERS),
        deletingId,
        deleteFile,
    };
}
